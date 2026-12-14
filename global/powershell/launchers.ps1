# CM Projects launchers for PowerShell. Source: C:\CM\Projects\global\powershell\launchers.ps1; the PowerShell profile
# dot-sources it from the repo (tools/setup.py step k), so an edit here is live in the next PowerShell window.
# ASCII only: Windows PowerShell 5.1 reads a file without a BOM in the ANSI code page.
#
#   claude [--tg] [--yolo] <claude args>
#     --tg    Telegram channel on (what claude-tg does: --settings ~/.claude/telegram-on.json --channels plugin:telegram@...)
#     --yolo  every permission on (--dangerously-skip-permissions)
#     Always starts a fresh top-level session: the CLAUDE_* variables a parent Claude session leaves are cleared for the
#     child only (the same list as global/bin/claude-fresh.cmd.in), so the session registers as a peer.
#     --tg is refused while a `codex --tg` session holds the bot (one server per bot).
#   codex [--tg] [--yolo] <codex args>
#     --yolo  every permission on (--dangerously-bypass-approvals-and-sandbox)
#     In a herdr terminal (HC_TERMINAL_ID set) --no-daemon is added, so the session knows its hc terminal.
#     --tg    Telegram for this interactive session, like claude --tg: harness/codex-telegram/src/relay.js runs hidden
#             beside it (refused while the Claude Telegram server runs). Phone messages go into this session with
#             `codex queue` and show in the terminal; Codex answers them with the MCP tool telegram_notify (the relay
#             sends the turn's last answer when it does not). With no prompt on the line, a short first prompt starts
#             the session at once, so the phone can reach it before anything is typed. The relay ends with codex.
#
# The flags are recognized only as whole arguments, anywhere on the line; every other argument passes through unchanged.
# A PowerShell function wins over claude.exe and codex.ps1/.cmd, so the plain names reach these functions. cmd, Git Bash
# and hc (herdr) launch lines are not affected.

$script:CmClaudeParentVars = @(
    'CLAUDECODE', 'CLAUDE_CODE_CHILD_SESSION', 'CLAUDE_CODE_SESSION_ID', 'CLAUDE_PID', 'CLAUDE_EFFORT',
    'CLAUDE_CODE_MESSAGING_SOCKET', 'CLAUDE_CODE_MESSAGING_TOKEN', 'CLAUDE_CODE_CHILD_NOTES_DIR',
    'CLAUDE_CODE_SESSION_ATTENDED', 'CLAUDE_CODE_ENTRYPOINT', 'CLAUDE_CODE_EXECPATH', 'CLAUDE_PLUGIN_DATA',
    'CLAUDE_CODE_STARTER_READS_FOLDER_SETTINGS'
)

function Split-CmLaunchFlags {
    # Returns @{ Tg; Yolo; Rest } from an argument list.
    param([object[]]$ArgList)
    $result = @{ Tg = $false; Yolo = $false; Rest = @() }
    foreach ($a in $ArgList) {
        if ($a -is [string] -and $a -ceq '--tg') { $result.Tg = $true }
        elseif ($a -is [string] -and $a -ceq '--yolo') { $result.Yolo = $true }
        else { $result.Rest += $a }
    }
    return $result
}

$script:CmRepo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$script:CmRelayJs = Join-Path $script:CmRepo 'harness\codex-telegram\src\relay.js'
$script:CmRelayFile = Join-Path $env:USERPROFILE '.codex\telegram\relay.json'
# codex options that take a value (the next argument is not the prompt)
$script:CmCodexValueOpts = @('-c', '--config', '--enable', '--disable', '--remote', '--remote-auth-token-env', '--env',
    '-i', '--image', '-m', '--model', '--local-provider', '-p', '--profile', '-s', '--sandbox', '-C', '--cd',
    '--add-dir', '-a', '--ask-for-approval')

function Get-CmCodexRelay {
    # The running `codex --tg` relay's record (pid, cwd, port, token), or $null.
    if (-not (Test-Path -LiteralPath $script:CmRelayFile)) { return $null }
    try { $rec = Get-Content -LiteralPath $script:CmRelayFile -Raw | ConvertFrom-Json } catch { return $null }
    $p = Get-Process -Id $rec.pid -ErrorAction SilentlyContinue
    if ($p -and $p.ProcessName -like 'node*') { return $rec }
    return $null
}

function claude {
    $f = Split-CmLaunchFlags $args
    if ($f.Tg) {
        $relay = Get-CmCodexRelay
        if ($relay) {
            Write-Error "claude --tg: a Codex Telegram session holds the bot (relay pid $($relay.pid), $($relay.cwd)). One bot serves one session: end that codex first. Nothing was started."
            return
        }
    }
    $exe = Get-Command claude -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $exe) { Write-Error 'claude: no claude.exe on PATH'; return }

    $pre = @()
    if ($f.Tg) {
        $pre += '--settings', (Join-Path $env:USERPROFILE '.claude\telegram-on.json'),
                '--channels', 'plugin:telegram@claude-plugins-official'
    }
    if ($f.Yolo) { $pre += '--dangerously-skip-permissions' }

    $saved = @{}
    foreach ($name in $script:CmClaudeParentVars) {
        $value = [Environment]::GetEnvironmentVariable($name, 'Process')
        if ($null -ne $value) {
            $saved[$name] = $value
            [Environment]::SetEnvironmentVariable($name, $null, 'Process')
        }
    }
    try {
        $rest = $f.Rest
        & $exe.Source @pre @rest
    } finally {
        foreach ($name in $saved.Keys) { [Environment]::SetEnvironmentVariable($name, $saved[$name], 'Process') }
    }
}

function codex {
    $f = Split-CmLaunchFlags $args
    $exe = Get-Command codex -CommandType ExternalScript, Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $exe) { Write-Error 'codex: not found on PATH'; return }

    $pre = @()
    if ($f.Yolo) { $pre += '--dangerously-bypass-approvals-and-sandbox' }
    $rest = @($f.Rest)
    # In a herdr terminal Codex must run its own process: on the shared daemon its shell commands and hooks get the
    # daemon's environment, without this terminal's HC_TERMINAL_ID, so the role hook prints nothing and `hc run`
    # records no parent (2026-12-14). `codex queue` (--tg) still reaches a --no-daemon session (tested 2026-12-14).
    if ($env:HC_TERMINAL_ID -and -not ($rest -ccontains '--no-daemon')) { $pre += '--no-daemon' }
    if (-not $f.Tg) {
        & $exe.Source @pre @rest
        return
    }

    $node = Get-Command node -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $node) { Write-Error 'codex --tg: node is not on PATH. Nothing was started.'; return }
    if (-not (Test-Path -LiteralPath $script:CmRelayJs)) { Write-Error "codex --tg: $($script:CmRelayJs) is missing (run python tools/setup.py). Nothing was started."; return }
    & $node.Source $script:CmRelayJs --preflight
    if ($LASTEXITCODE -ne 0) { Write-Error 'codex --tg: refused (see above). Nothing was started.'; return }

    # The session's folder (-C/--cd wins) and whether a prompt is on the line.
    $cwd = (Get-Location).ProviderPath
    $hasPrompt = $false
    $subcommands = @('exec', 'e', 'review', 'resume', 'fork', 'agents', 'login', 'logout', 'mcp', 'plugin', 'app-server',
        'remote-control', 'app', 'completion', 'update', 'doctor', 'sandbox', 'debug', 'queue', 'archive', 'delete',
        'unarchive', 'features', 'help', 'exec-server', 'migrate-rollouts', 'migrate-nfs-db')
    for ($i = 0; $i -lt $rest.Count; $i++) {
        $a = [string]$rest[$i]
        if ($a -ceq '-C' -or $a -ceq '--cd') { if ($i + 1 -lt $rest.Count) { $cwd = (Resolve-Path -LiteralPath ([string]$rest[$i + 1])).ProviderPath }; $i++; continue }
        if ($a.StartsWith('-')) { if (($script:CmCodexValueOpts -ccontains $a) -and -not $a.Contains('=')) { $i++ }; continue }
        if ($i -eq 0 -and $subcommands -ccontains $a) {
            if ($a -cne 'resume' -and $a -cne 'fork') { Write-Error "codex --tg: only an interactive session (no subcommand, or resume/fork) can take Telegram. Nothing was started."; return }
            $hasPrompt = $true   # resume/fork: the session already exists or is picked
            break
        }
        $hasPrompt = $true
        break
    }
    if (-not $hasPrompt) {
        $rest += 'Telegram session check: reply with only the word READY. Do not run any command.'
    }

    $cwdArg = $cwd
    if ($cwdArg.EndsWith('\')) { $cwdArg += '.' }
    $since = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
    $relayArgs = "`"$($script:CmRelayJs)`" --cwd `"$cwdArg`" --since $since --parent $PID"
    $relay = Start-Process -FilePath $node.Source -ArgumentList $relayArgs -WindowStyle Hidden -PassThru
    try {
        & $exe.Source @pre @rest
    } finally {
        $rec = Get-CmCodexRelay
        if ($rec -and $rec.pid -eq $relay.Id) {
            try {
                Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:$($rec.port)/shutdown" -Headers @{ Authorization = "Bearer $($rec.token)" } -Body '{}' -ContentType 'application/json' -TimeoutSec 5 | Out-Null
            } catch { }
            if (-not $relay.WaitForExit(5000)) { Stop-Process -Id $relay.Id -Force -ErrorAction SilentlyContinue }
        } elseif (-not $relay.HasExited) {
            Stop-Process -Id $relay.Id -Force -ErrorAction SilentlyContinue
        }
    }
}
