' Starts Portero without a console window (the Desktop shortcut points here).
Set fso = CreateObject("Scripting.FileSystemObject")
base = fso.GetParentFolderName(WScript.ScriptFullName)
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = base
sh.Run """" & base & "\node_modules\electron\dist\electron.exe"" """ & base & """", 0, False
