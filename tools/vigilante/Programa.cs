// Vigilante nativo del widget de barra de tareas.
// Un solo ejecutable pequeno que sabe tres cosas que Electron no expone:
//   1. Anclar la ventana del widget a la barra de tareas de Windows (Shell_TrayWnd),
//      que es lo que hace un widget nativo: se queda en la banda, no pelea con el
//      menu Inicio, y desaparece con la barra.
//   2. Detectar una aplicacion en pantalla completa de verdad: estado de
//      notificaciones del shell (QUNS_RUNNING_D3D_FULL_SCREEN), foco exclusivo y
//      ventana en primer plano que cubre el monitor entero.
//   3. Vigilar sin bucles de refresco: solo habla cuando cambia algo.
//
// Modos:
//   Vigilante.exe anclar <hwnd>    ancla esa ventana a la barra y devuelve JSON
//   Vigilante.exe soltar <hwnd>    la suelta de la barra (movimiento libre)
//   Vigilante.exe estado [hwnd]    imprime una linea JSON con el estado actual
//   Vigilante.exe vigilar <hwnd> <ms> <ppid> [bandera-suelto]
//                                  imprime una linea JSON cada vez que cambia algo
//                                  y suelta/ancla la ventana segun el archivo
//
// Compilado con tools\vigilante\compilar.ps1 a build\vigilante.exe.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

internal static class Programa
{
    // ---------- Win32 ----------
    private delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")]
    private static extern bool EnumWindows(EnumProc callback, IntPtr lParam);

    [DllImport("user32.dll", EntryPoint = "GetWindowLongPtrW", SetLastError = true)]
    private static extern IntPtr GetWindowLongPtr(IntPtr hWnd, int indice);

    [DllImport("user32.dll", EntryPoint = "SetWindowLongPtrW", SetLastError = true)]
    private static extern IntPtr SetWindowLongPtr(IntPtr hWnd, int indice, IntPtr valor);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool SetWindowPos(IntPtr hWnd, IntPtr insertar, int x, int y, int cx, int cy, uint banderas);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr FindWindow(string clase, string titulo);

    [DllImport("user32.dll")]
    private static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll")]
    private static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);

    [DllImport("user32.dll")]
    private static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll")]
    private static extern bool IsWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    private static extern IntPtr MonitorFromWindow(IntPtr hWnd, uint banderas);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern bool GetMonitorInfo(IntPtr monitor, ref MONITORINFO info);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern int GetClassName(IntPtr hWnd, StringBuilder texto, int maximo);

    [DllImport("user32.dll")]
    private static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);

    [DllImport("shell32.dll")]
    private static extern int SHQueryUserNotificationState(out int estado);

    [StructLayout(LayoutKind.Sequential)]
    private struct RECT
    {
        public int Left;
        public int Top;
        public int Right;
        public int Bottom;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct MONITORINFO
    {
        public int cbSize;
        public RECT rcMonitor;
        public RECT rcWork;
        public uint dwFlags;
    }

    private const int GWLP_HWNDPARENT = -8;
    private const int GWL_EXSTYLE = -20;
    private const uint WS_EX_TOPMOST = 0x00000008;
    private const uint SWP_NOSIZE = 0x0001;
    private const uint SWP_NOMOVE = 0x0002;
    private const uint SWP_NOACTIVATE = 0x0010;
    private const uint SWP_NOOWNERZORDER = 0x0200;
    private static readonly IntPtr HWND_TOP = IntPtr.Zero;
    private static readonly IntPtr HWND_NOTOPMOST = new IntPtr(-2);

    // QUNS: el shell dice si hay una aplicacion a pantalla completa.
    private const int QUNS_NOT_PRESENT = 1;
    private const int QUNS_BUSY = 2;
    private const int QUNS_RUNNING_D3D_FULL_SCREEN = 3;
    private const int QUNS_PRESENTATION_MODE = 4;
    private const int QUNS_ACCEPTS_NOTIFICATIONS = 5;
    private const int QUNS_QUIET_TIME = 6;
    private const int QUNS_APP = 7;

    private static string NombreProceso(uint pid)
    {
        try
        {
            return Process.GetProcessById((int)pid).ProcessName;
        }
        catch
        {
            return "";
        }
    }

    private static string ClaseDe(IntPtr hWnd)
    {
        var texto = new StringBuilder(256);
        GetClassName(hWnd, texto, texto.Capacity);
        return texto.ToString();
    }

    private static string Numero(double valor)
    {
        return valor.ToString("0.##", CultureInfo.InvariantCulture);
    }

    // ---------- Anclaje ----------
    // El truco de un widget nativo: la ventana pasa a ser propiedad de la barra
    // de tareas. Windows la dibuja por encima de la barra, la esconde con ella y
    // el menu Inicio se pinta por encima sin que haya que pelear por el z-order.
    private static IntPtr BarraDeTareas()
    {
        IntPtr barra = FindWindow("Shell_TrayWnd", null);
        if (barra == IntPtr.Zero) barra = FindWindow("Shell_SecondaryTrayWnd", null);
        return barra;
    }

    private static bool Anclar(IntPtr ventana)
    {
        IntPtr barra = BarraDeTareas();
        if (barra == IntPtr.Zero) return false;
        if (!IsWindow(ventana)) return false;

        IntPtr anterior = SetWindowLongPtr(ventana, GWLP_HWNDPARENT, barra);
        if (anterior == IntPtr.Zero && Marshal.GetLastWin32Error() != 0) return false;

        // Ojo: aqui NO se toca el estilo WS_EX_TOPMOST. Quitarlo con
        // SetWindowLongPtr no cambia la banda de la ventana, pero el siguiente
        // hide/show la recoloaba como ventana normal, es decir, DEBAJO de la
        // barra de tareas: el widget desaparecia hasta reiniciar la app.
        // Ser propiedad de la barra basta para portarse como un widget.
        SetWindowPos(ventana, HWND_TOP, 0, 0, 0, 0,
            SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_NOOWNERZORDER);
        return true;
    }

    // ---------- Movimiento libre ----------
    // Suelta la ventana de la barra de tareas. El flag lo consulta el bucle de
    // vigilar: si existe, el widget deja de estar anclado y se puede mover por
    // toda la pantalla. Al borrarlo, vuelve a la barra.
    private static void Soltar(IntPtr ventana)
    {
        if (ventana == IntPtr.Zero || !IsWindow(ventana)) return;
        SetWindowLongPtr(ventana, GWLP_HWNDPARENT, IntPtr.Zero);
        SetWindowPos(ventana, HWND_TOP, 0, 0, 0, 0,
            SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE);
    }

    // ---------- Deteccion de pantalla completa ----------
    private static int EstadoNotificaciones()
    {
        int estado;
        if (SHQueryUserNotificationState(out estado) != 0) return -1;
        return estado;
    }

    private static bool EsVentanaDeShell(string clase, string proceso)
    {
        if (clase == "Progman" || clase == "WorkerW") return true;
        if (clase == "Shell_TrayWnd" || clase == "Shell_SecondaryTrayWnd") return true;
        if (clase == "Windows.UI.Core.CoreWindow") return true;
        if (proceso == "explorer") return true;
        if (proceso == "StartMenuExperienceHost") return true;
        if (proceso == "SearchHost" || proceso == "SearchApp") return true;
        if (proceso == "ShellExperienceHost") return true;
        if (proceso == "TextInputHost") return true;
        return false;
    }

    private sealed class Estado
    {
        public bool PantallaCompleta;
        public string Motivo = "nada";
        public bool MenuInicio;
        public long Barra;
        public bool Anclado;
        public IntPtr Primero = IntPtr.Zero;
        public string ClasePrimero = "";
        public string ProcesoPrimero = "";
        public int Quns = -1;
        public RECT RectPrimero;
        public RECT MonitorPrimero;
        public long Ventana;
        public bool Visible;

        public string AJson()
        {
            var sb = new StringBuilder(512);
            sb.Append("{");
            sb.Append("\"pantallaCompleta\":").Append(PantallaCompleta ? "true" : "false");
            sb.Append(",\"motivo\":\"").Append(Motivo).Append("\"");
            sb.Append(",\"menuInicio\":").Append(MenuInicio ? "true" : "false");
            sb.Append(",\"barra\":").Append(Barra);
            sb.Append(",\"anclado\":").Append(Anclado ? "true" : "false");
            sb.Append(",\"quns\":").Append(Quns);
            sb.Append(",\"primero\":\"").Append(Escapar(ClasePrimero)).Append("\"");
            sb.Append(",\"proceso\":\"").Append(Escapar(ProcesoPrimero)).Append("\"");
            sb.Append(",\"rect\":[").Append(RectPrimero.Left).Append(",").Append(RectPrimero.Top).Append(",")
              .Append(RectPrimero.Right).Append(",").Append(RectPrimero.Bottom).Append("]");
            sb.Append(",\"monitor\":[").Append(MonitorPrimero.Left).Append(",").Append(MonitorPrimero.Top).Append(",")
              .Append(MonitorPrimero.Right).Append(",").Append(MonitorPrimero.Bottom).Append("]");
            sb.Append(",\"ventana\":").Append(Ventana);
            sb.Append(",\"visible\":").Append(Visible ? "true" : "false");
            sb.Append("}");
            return sb.ToString();
        }

        private static string Escapar(string valor)
        {
            if (string.IsNullOrEmpty(valor)) return "";
            return valor.Replace("\\", "\\\\").Replace("\"", "\\\"");
        }
    }

    private static Estado Medir(IntPtr ventana)
    {
        var estado = new Estado();
        estado.Ventana = ventana.ToInt64();
        estado.Visible = ventana != IntPtr.Zero && IsWindowVisible(ventana);
        estado.Barra = BarraDeTareas().ToInt64();
        estado.Anclado = ventana != IntPtr.Zero && GetWindowLongPtr(ventana, GWLP_HWNDPARENT) == BarraDeTareas() && estado.Barra != 0;
        estado.Quns = EstadoNotificaciones();

        // 1) Foco exclusivo / D3D a pantalla completa: lo dice el propio shell.
        if (estado.Quns == QUNS_RUNNING_D3D_FULL_SCREEN)
        {
            estado.PantallaCompleta = true;
            estado.Motivo = "d3d";
        }
        else if (estado.Quns == QUNS_BUSY || estado.Quns == QUNS_PRESENTATION_MODE)
        {
            estado.PantallaCompleta = true;
            estado.Motivo = estado.Quns == QUNS_BUSY ? "busy" : "presentacion";
        }

        // 2) Ventana en primer plano que cubre el monitor entero.
        IntPtr primero = GetForegroundWindow();
        if (primero != IntPtr.Zero)
        {
            RECT rect;
            GetWindowRect(primero, out rect);
            estado.RectPrimero = rect;
            estado.ClasePrimero = ClaseDe(primero);
            uint pid;
            GetWindowThreadProcessId(primero, out pid);
            estado.ProcesoPrimero = NombreProceso(pid);

            IntPtr monitor = MonitorFromWindow(primero, 2); // MONITOR_DEFAULTTONEAREST
            if (monitor != IntPtr.Zero)
            {
                var info = new MONITORINFO();
                info.cbSize = Marshal.SizeOf(typeof(MONITORINFO));
                if (GetMonitorInfo(monitor, ref info))
                {
                    estado.MonitorPrimero = info.rcMonitor;
                    bool cubre = rect.Left <= info.rcMonitor.Left + 1 && rect.Top <= info.rcMonitor.Top + 1
                              && rect.Right >= info.rcMonitor.Right - 1 && rect.Bottom >= info.rcMonitor.Bottom - 1;
                    bool cubreAncho = (rect.Right - rect.Left) >= (info.rcMonitor.Right - info.rcMonitor.Left) - 1;
                    if (!estado.PantallaCompleta && cubre && cubreAncho
                        && !EsVentanaDeShell(estado.ClasePrimero, estado.ProcesoPrimero))
                    {
                        estado.PantallaCompleta = true;
                        estado.Motivo = estado.ClasePrimero == "" ? "sin-clase" : "cubre-monitor";
                    }
                }
            }
        }

        // 3) El menu Inicio, para saber por que desaparece el widget si pasa.
        EnumWindows((h, _) =>
        {
            if (!IsWindowVisible(h)) return true;
            string clase = ClaseDe(h);
            if (clase != "Windows.UI.Core.CoreWindow") return true;
            uint pid;
            GetWindowThreadProcessId(h, out pid);
            string proceso = NombreProceso(pid);
            if (proceso == "StartMenuExperienceHost")
            {
                estado.MenuInicio = true;
                return false;
            }
            return true;
        }, IntPtr.Zero);

        return estado;
    }

    private static long LeerHwnd(string texto)
    {
        if (string.IsNullOrEmpty(texto)) return 0;
        texto = texto.Trim();
        long valor;
        if (texto.StartsWith("0x", StringComparison.OrdinalIgnoreCase))
        {
            long.TryParse(texto.Substring(2), NumberStyles.HexNumber, CultureInfo.InvariantCulture, out valor);
            return valor;
        }
        long.TryParse(texto, out valor);
        return valor;
    }

    private static void Esperar(int milisegundos)
    {
        Thread.Sleep(milisegundos);
    }

    private static int Main(string[] args)
    {
        string modo = args.Length > 0 ? args[0].ToLowerInvariant() : "estado";
        IntPtr ventana = new IntPtr(args.Length > 1 ? LeerHwnd(args[1]) : 0);
        int intervalo = args.Length > 2 ? Math.Max(200, (int)LeerHwnd(args[2])) : 400;
        int padre = args.Length > 3 ? (int)LeerHwnd(args[3]) : 0;
        string banderaSuelto = args.Length > 4 ? args[4] : "";

        if (modo == "anclar")
        {
            bool bien = Anclar(ventana);
            var estado = Medir(ventana);
            Console.WriteLine(estado.AJson());
            return bien ? 0 : 2;
        }

        if (modo == "soltar")
        {
            if (ventana != IntPtr.Zero && IsWindow(ventana))
            {
                SetWindowLongPtr(ventana, GWLP_HWNDPARENT, IntPtr.Zero);
            }
            Console.WriteLine("{\"ok\":true}");
            return 0;
        }

        if (modo == "estado")
        {
            Console.WriteLine(Medir(ventana).AJson());
            return 0;
        }

        if (modo == "vigilar")
        {
            // Un anclaje inicial (salvo que el widget este en movimiento libre) y
            // despues solo cambios: nada de refrescos ciegos.
            bool suelto = banderaSuelto != "" && File.Exists(banderaSuelto);
            if (!suelto && ventana != IntPtr.Zero && IsWindow(ventana)) Anclar(ventana);
            string ultima = "";
            long ultimoLatido = 0;
            while (true)
            {
                // Si el padre desaparece (app cerrada de golpe), no queda un
                // vigilante huerfano mirando la pantalla para siempre.
                if (padre > 0)
                {
                    try
                    {
                        Process.GetProcessById(padre);
                    }
                    catch
                    {
                        return 0;
                    }
                }

                // El movimiento libre se enciende y se apaga con un archivo: la
                // app lo crea o lo borra y el vigilante reacciona en el acto.
                bool ahoraSuelto = banderaSuelto != "" && File.Exists(banderaSuelto);
                if (ahoraSuelto != suelto)
                {
                    suelto = ahoraSuelto;
                    if (suelto) Soltar(ventana); else Anclar(ventana);
                }

                var estado = Medir(ventana);
                if (!suelto && estado.Barra != 0 && ventana != IntPtr.Zero && IsWindow(ventana))
                {
                    if (GetWindowLongPtr(ventana, GWLP_HWNDPARENT) != BarraDeTareas()) Anclar(ventana);
                }
                string linea = estado.AJson();
                long ahora = DateTime.UtcNow.Ticks / TimeSpan.TicksPerMillisecond;
                if (linea != ultima)
                {
                    Console.WriteLine(linea);
                    Console.Out.Flush();
                    ultima = linea;
                }
                else if (ahora - ultimoLatido > 10000)
                {
                    Console.WriteLine("{\"latido\":" + ahora + "}");
                    Console.Out.Flush();
                    ultimoLatido = ahora;
                }
                Esperar(intervalo);
            }
        }

        if (modo == "prueba-pantalla")
        {
            // Para las pruebas: imprime el estado y la medida del primer plano.
            var e = Medir(ventana);
            Console.WriteLine(e.AJson());
            return e.PantallaCompleta ? 1 : 0;
        }

        Console.Error.WriteLine("Modo desconocido: " + modo);
        return 64;
    }
}
