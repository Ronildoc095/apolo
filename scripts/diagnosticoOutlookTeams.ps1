# Mostra qual caminho sem Graph este computador permite. Só lê: não abre programas nem mensagens.
$chave = 'HKCU:\Software\Microsoft\Office\16.0\Outlook'
$caminho = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\OUTLOOK.EXE' -ErrorAction SilentlyContinue).'(default)'
$classico = [bool]($caminho -and (Test-Path $caminho))
$perfis = @(Get-ChildItem "$chave\Profiles" -ErrorAction SilentlyContinue).Count
$com = Test-Path 'Registry::HKEY_CLASSES_ROOT\Outlook.Application\CLSID'
$novo = [bool](Get-AppxPackage Microsoft.OutlookForWindows -ErrorAction SilentlyContinue)
$teams = [bool](Get-AppxPackage MSTeams -ErrorAction SilentlyContinue)
$modo = "$($ExecutionContext.SessionState.LanguageMode)"

$conclusao = if (-not ($classico -and $com)) { 'Sem Outlook classico: usar Power Automate ou sessao web ja aberta.' }
  elseif ($perfis -eq 0) { 'Outlook classico instalado, mas sem conta: abrir uma vez e entrar na conta.' }
  else { 'Outlook classico configurado: automacao nativa (COM) possivel.' }

[pscustomobject]@{
  OutlookClassico = $classico; PerfisDoClassico = $perfis; ComRegistrado = $com
  OutlookNovo = $novo; TeamsNovo = $teams
  PowerShell = $modo # ConstrainedLanguage indica bloqueio da TI a scripts
  Conclusao = $conclusao
} | Format-List
