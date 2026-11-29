' Lanza Portero sin ventana de consola (el acceso del Escritorio apunta aqui).
Set fso = CreateObject("Scripting.FileSystemObject")
base = fso.GetParentFolderName(WScript.ScriptFullName)
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = base
sh.Run """" & base & "\node_modules\electron\dist\electron.exe"" """ & base & """", 0, False
