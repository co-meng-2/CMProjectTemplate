try {
    $hookData = [Console]::In.ReadToEnd() | ConvertFrom-Json
} catch {
    $hookData = $null
}

$title = "Claude Code"
$projectName = "작업"
try {
    if ($hookData.cwd) {
        $projectName = Split-Path $hookData.cwd -Leaf
    }
} catch { }
$body = "[$projectName] 응답 완료"

# Win32 API for window activation
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win32 {
    [DllImport("user32.dll")]
    public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")]
    public static extern bool IsIconic(IntPtr hWnd);
    public const int SW_RESTORE = 9;
}
"@

# Find parent terminal window handle by walking process tree
$terminalHwnd = [IntPtr]::Zero
try {
    $proc = Get-Process -Id $PID
    while ($proc) {
        $parentId = (Get-CimInstance Win32_Process -Filter "ProcessId=$($proc.Id)" -ErrorAction SilentlyContinue).ParentProcessId
        if (-not $parentId) { break }
        $parentProc = Get-Process -Id $parentId -ErrorAction SilentlyContinue
        if (-not $parentProc) { break }
        if ($parentProc.MainWindowHandle -ne [IntPtr]::Zero) {
            $terminalHwnd = $parentProc.MainWindowHandle
            break
        }
        $proc = $parentProc
    }
} catch { }

Add-Type -AssemblyName System.Windows.Forms
$n = New-Object System.Windows.Forms.NotifyIcon
$n.Icon = [System.Drawing.SystemIcons]::Information
$n.Visible = $true

# Register click handler to activate terminal window
$n.Add_BalloonTipClicked({
    if ($terminalHwnd -ne [IntPtr]::Zero) {
        if ([Win32]::IsIconic($terminalHwnd)) {
            [Win32]::ShowWindow($terminalHwnd, [Win32]::SW_RESTORE)
        }
        [Win32]::SetForegroundWindow($terminalHwnd)
    }
})

$n.ShowBalloonTip(5000, $title, $body, 'Info')

# Run message loop to process click events (up to 5 seconds)
$sw = [System.Diagnostics.Stopwatch]::StartNew()
while ($sw.ElapsedMilliseconds -lt 5000) {
    [System.Windows.Forms.Application]::DoEvents()
    Start-Sleep -Milliseconds 100
}
$n.Dispose()
