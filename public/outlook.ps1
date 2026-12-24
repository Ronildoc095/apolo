# Auxiliar de e-mail: fica aberto e responde uma linha JSON para cada linha JSON recebida.
# Clássico: automação nativa (COM). Novo Outlook: interface de acessibilidade do Windows (UI Automation).
param(
  [string]$Via = 'auto', # auto, classico ou novo
  [switch]$Ensaio # prepara e confere a mensagem, mas não envia
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
Add-Type 'using System;using System.Runtime.InteropServices;public class Janela{[DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int c);[DllImport("user32.dll")]public static extern bool IsIconic(IntPtr h);}'
$UIA = [System.Windows.Automation.AutomationElement]
$Tudo = [System.Windows.Automation.Condition]::TrueCondition
$RxEmail = '[\w.+''-]+@[\w-]+(\.[\w-]+)+'
$SMTP = 'http://schemas.microsoft.com/mapi/proptag/0x5D01001F'

# ---------- Outlook clássico ----------
function PerfilPadraoTemConta {
  $b = 'HKCU:\Software\Microsoft\Office\16.0\Outlook'
  $p = (Get-ItemProperty $b -ErrorAction SilentlyContinue).DefaultProfile
  if (-not $p) { return $false }
  foreach ($k in Get-ChildItem "$b\Profiles\$p" -Recurse -ErrorAction SilentlyContinue) {
    $v = $k.GetValue('Account Name')
    if ($v -is [byte[]]) { $v = [Text.Encoding]::Unicode.GetString($v) }
    if ("$v" -match $RxEmail) { return $true }
  }
  return $false
}
function ObterClassico {
  if ($Via -eq 'novo') { return $null }
  try { $ol = [Runtime.InteropServices.Marshal]::GetActiveObject('Outlook.Application') }
  catch {
    # Só abre o programa se já houver conta; senão apareceria o assistente de configuração.
    if (-not (PerfilPadraoTemConta)) { return $null }
    $ol = New-Object -ComObject Outlook.Application
  }
  if ($ol.Session.Accounts.Count -eq 0) { return $null }
  return $ol
}
function ContaClassico($ol) {
  $padrao = $ol.Session.DefaultStore.StoreID
  foreach ($a in $ol.Session.Accounts) { if ($a.DeliveryStore -and $a.DeliveryStore.StoreID -eq $padrao) { return $a } }
  return $ol.Session.Accounts.Item(1)
}
function TextoDasl([string]$t) { ($t -replace '["%\[\]]', ' ').Trim() -replace "'", "''" }
function Curto([string]$t, [int]$n) { if ($t.Length -gt $n) { $t.Substring(0, $n) + '…' } else { $t } }

# "teste do agente" procura por "teste" e "agente", em qualquer ordem.
function Palavras([string]$t) { @(($t -split '[^\p{L}\d@._-]+') | Where-Object { $_.Length -gt 2 -and $_ -notin 'dos', 'das', 'com', 'para', 'por', 'uma', 'sobre' }) }
function SemAcento([string]$t) { ($t.Normalize('FormD') -replace '\p{M}', '').ToLower() }
function ListarClassico($ol, $r) {
  $f = @()
  if ($r.naoLidos) { $f += '"urn:schemas:httpmail:read" = 0' }
  foreach ($termo in (Palavras $r.busca)) {
    # Cada palavra vale como foi dita ou sem acento.
    $ou = foreach ($b in @((TextoDasl $termo), (TextoDasl (SemAcento $termo))) | Select-Object -Unique) { foreach ($campo in 'subject', 'fromname', 'textdescription') { """urn:schemas:httpmail:$campo"" LIKE '%$b%'" } }
    $f += "($($ou -join ' OR '))"
  }
  $entrada = (ContaClassico $ol).DeliveryStore.GetDefaultFolder(6)
  $t = if ($f.Count) { $entrada.GetTable('@SQL=' + ($f -join ' AND ')) } else { $entrada.GetTable() }
  foreach ($c in 'SenderName', 'ReceivedTime', 'UnRead') { [void]$t.Columns.Add($c) }
  $t.Sort('[ReceivedTime]', $true)
  $itens = @()
  while (-not $t.EndOfTable -and $itens.Count -lt $r.quantidade) {
    $l = $t.GetNextRow()
    $itens += @{ id = $l.Item('EntryID'); de = "$($l.Item('SenderName'))"; assunto = "$($l.Item('Subject'))"; quando = ([datetime]$l.Item('ReceivedTime')).ToString('dd/MM/yyyy HH:mm'); naoLido = [bool]$l.Item('UnRead') }
  }
  return @{ itens = $itens }
}
function LerClassico($ol, $r) {
  $m = $ol.Session.GetItemFromID($r.id)
  return @{ de = "$($m.SenderName)"; para = "$($m.To)"; assunto = "$($m.Subject)"; quando = $m.ReceivedTime.ToString('dd/MM/yyyy HH:mm'); texto = Curto "$($m.Body)" 6000 }
}
function AgendaClassico($ol, $r) {
  $it = (ContaClassico $ol).DeliveryStore.GetDefaultFolder(9).Items
  $it.Sort('[Start]'); $it.IncludeRecurrences = $true
  $a = (Get-Date).Date
  $itens = @()
  # Com recorrências, Count não é confiável: percorre com limite.
  foreach ($c in $it.Restrict("[End] > '$($a.ToString('g'))' AND [Start] < '$($a.AddDays($r.dias).ToString('g'))'")) {
    $itens += @{ assunto = "$($c.Subject)"; inicio = $c.Start.ToString('dd/MM/yyyy HH:mm'); fim = $c.End.ToString('HH:mm'); local = "$($c.Location)"; diaInteiro = [bool]$c.AllDayEvent }
    if ($itens.Count -ge 50) { break }
  }
  return @{ itens = $itens }
}
function EnderecoDe($entrada) {
  try { $u = $entrada.GetExchangeUser(); if ($u -and $u.PrimarySmtpAddress) { return $u.PrimarySmtpAddress } } catch {}
  return "$($entrada.Address)"
}
function ContatoClassico($ol, $r) {
  $achados = @{}
  $somar = { param($nome, $end) if ("$end" -match "^$RxEmail$" -and -not $achados.ContainsKey("$end".ToLower())) { $achados["$end".ToLower()] = "$nome" } }
  $d = $ol.Session.CreateRecipient($r.nome)
  if ($d.Resolve()) { & $somar $d.Name (EnderecoDe $d.AddressEntry) }
  $b = TextoDasl $r.nome
  $loja = (ContaClassico $ol).DeliveryStore
  $t = $loja.GetDefaultFolder(6).GetTable("@SQL=""urn:schemas:httpmail:fromname"" LIKE '%$b%'")
  [void]$t.Columns.Add('SenderName'); [void]$t.Columns.Add($SMTP); $t.Sort('[LastModificationTime]', $true)
  for ($i = 0; $i -lt 100 -and -not $t.EndOfTable; $i++) { $l = $t.GetNextRow(); & $somar $l.Item('SenderName') $l.Item($SMTP) }
  $n = 0
  foreach ($m in $loja.GetDefaultFolder(5).Items.Restrict("@SQL=""urn:schemas:httpmail:displayto"" LIKE '%$b%'")) {
    foreach ($x in $m.Recipients) { if ($x.Name -like "*$($r.nome)*") { & $somar $x.Name (EnderecoDe $x.AddressEntry) } }
    if (++$n -ge 20) { break }
  }
  return @{ itens = @($achados.Keys | Select-Object -First 6 | ForEach-Object { @{ nome = $achados[$_]; endereco = $_ } }) }
}
function EnviarClassico($ol, $r) {
  $conta = ContaClassico $ol
  if ($conta.SmtpAddress -ne $r.de) { throw 'A conta do Outlook mudou depois da confirmação. Nada foi enviado.' }
  $loja = $conta.DeliveryStore
  $m = $loja.GetDefaultFolder(16).Items.Add(0) # nos Rascunhos da própria conta: define o remetente
  try {
    foreach ($p in $r.para) { [void]$m.Recipients.Add($p) }
    $m.Subject = $r.assunto; $m.Body = $r.texto
    if (-not $m.Recipients.ResolveAll() -or $m.Recipients.Count -ne @($r.para).Count) { throw 'O Outlook não reconheceu os destinatários. Nada foi enviado.' }
  } catch { try { $m.Close(1) } catch {}; throw }
  if ($Ensaio) { $m.Close(1); return @{ ensaio = $true } }
  $f = "@SQL=""urn:schemas:httpmail:subject"" = '$($r.assunto -replace "'", "''")'"
  # Compara com o que já havia em Enviados, e não com a hora: o relógio do computador pode estar errado.
  $enviados = $loja.GetDefaultFolder(5)
  $antes = $enviados.Items.Restrict($f).Count
  $m.Send()
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 250
    if ($enviados.Items.Restrict($f).Count -gt $antes) { return @{ confirmado = $true } }
  }
  return @{ confirmado = $false }
}

# ---------- Novo Outlook ----------
function JanelasNovo {
  foreach ($p in Get-Process olk -ErrorAction SilentlyContinue) {
    $c = New-Object System.Windows.Automation.PropertyCondition($UIA::ProcessIdProperty, $p.Id)
    foreach ($w in $UIA::RootElement.FindAll('Children', $c)) { $w }
  }
}
function Tipo($e) { $e.Current.ControlType.ProgrammaticName -replace 'ControlType\.', '' }
# Lê a janela principal. Minimizada, ela não entrega nada: volta sem tomar o foco e é minimizada de novo.
function ComJanelaPrincipal([scriptblock]$ler) {
  # Mensagens abertas têm janela própria, com o assunto no título; a principal termina em "Outlook".
  $w = @(JanelasNovo | Where-Object { $_.Current.ClassName -eq 'Outlook Host' } | Sort-Object { $_.Current.Name -notmatch 'Outlook$' })[0]
  if (-not $w) { throw 'O Outlook não está aberto neste computador.' }
  $h = [IntPtr]$w.Current.NativeWindowHandle
  $min = [Janela]::IsIconic($h)
  if ($min) { [void][Janela]::ShowWindow($h, 4) }
  try {
    # A primeira leitura só liga a acessibilidade da janela; repete até vir conteúdo.
    for ($i = 0; $i -lt 12; $i++) { $r = & $ler $w; if ($r) { return $r }; Start-Sleep -Milliseconds 300 }
    return $null
  } finally {
    # Com uma arrumação pendente, a janela só é minimizada depois dela.
    if ($min) { if ($script:arrumar) { $script:arrumar.minimizar = $h } else { [void][Janela]::ShowWindow($h, 7) } }
  }
}
function ContaNovo {
  ComJanelaPrincipal { param($w)
    foreach ($e in $w.FindAll('Descendants', $Tudo)) { if ((Tipo $e) -eq 'TreeItem' -and $e.Current.Name -match $RxEmail) { return $Matches[0] } }
  }
}
# Uma leitura só traz nome e identificador de tudo. A visão Raw mostra identificadores que a padrão esconde.
$Lote = New-Object System.Windows.Automation.CacheRequest
$Lote.TreeFilter = [System.Windows.Automation.Automation]::RawViewCondition
foreach ($prop in $UIA::NameProperty, $UIA::AutomationIdProperty, $UIA::ControlTypeProperty) { $Lote.Add($prop) }
function Elementos($raiz) {
  $Lote.Push()
  try { $achados = $raiz.FindAll('Descendants', $Tudo) } finally { $Lote.Pop() }
  foreach ($el in $achados) {
    if (-not $el.Cached.ControlType) { continue } # sumiu da tela durante a leitura
    [pscustomobject]@{ el = $el; id = [string]$el.Cached.AutomationId; nome = [string]$el.Cached.Name; tipo = $el.Cached.ControlType.ProgrammaticName.Substring(12) }
  }
}
function Limpo([string]$s) { ($s -replace '[\u034F\u200B-\u200F\u2060\uFEFF\u00AD]', '' -replace '\s+', ' ').Trim() }
function Acionar($el) {
  $padrao = $null
  if ($el.TryGetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern, [ref]$padrao)) { $padrao.Invoke() }
  else { $el.GetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern).Toggle() }
}
# Identificadores dos botões Email e Calendário na barra lateral: iguais em qualquer idioma.
$BotaoEmail = 'ddea774c-382b-47d7-aab5-adc2139a80'; $BotaoAgenda = '8cbeb86f-83e1-43b5-aaba-cd3514322f'
# Só a área de conteúdo, sem a faixa de opções: metade dos elementos em cada leitura repetida.
function Area($els, $w) { $m = @($els | Where-Object { $_.id -eq 'MainModule' })[0]; if ($m) { $m.el } else { $w } }
function IrPara($els, [string]$botao) {
  $b = @($els | Where-Object { $_.id -like "$botao*" })[0]
  if (-not $b) { throw 'Não encontrei a barra lateral do Outlook. Deixe a janela principal aberta.' }
  Acionar $b.el
}
# Lista de mensagens na tela. Se a pessoa estava em outra área, como o Calendário, vai para o Email.
function TelaEmail($w) {
  $els = @(Elementos $w); if ($els.Count -lt 60) { return $null }
  if ($els | Where-Object { $_.id -eq 'MailList' }) { return $els }
  IrPara $els $BotaoEmail
  for ($k = 0; $k -lt 25; $k++) { Start-Sleep -Milliseconds 200; $els = @(Elementos $w); if ($els | Where-Object { $_.tipo -eq 'ListItem' -and $_.id.Length -gt 15 }) { return $els } }
}
function ListarNovo($r) {
  $itens = @(ComJanelaPrincipal { param($w)
    $els = @(TelaEmail $w); if ($els.Count -lt 60) { return $null }
    $lista = @(); $atual = $null; $dentro = $false
    foreach ($e in $els) {
      if ($e.id -eq 'MailList') { $dentro = $true }
      if ($e.id -eq 'ReadingPaneContainerId' -or $e.id -like 'groupHeader*') { $atual = $null }
      if ($e.id -eq 'ReadingPaneContainerId') { $dentro = $false }
      if (-not $dentro) { continue }
      if ($e.tipo -eq 'ListItem') { $atual = $null; if ($e.id.Length -gt 15) { $atual = @{ id = $e.id; resumo = Limpo $e.nome; textos = @() }; $lista += $atual } }
      elseif ($atual -and $e.tipo -eq 'Text' -and (Limpo $e.nome)) { $atual.textos += Limpo $e.nome }
    }
    if ($lista.Count) { , $lista }
  })
  if (-not $itens) { throw 'Não consegui ler as mensagens. Deixe o Outlook aberto na Caixa de Entrada.' }
  $saida = @()
  foreach ($m in $itens) {
    $novo = $m.resumo -match '^(Não lid[ao]s?|Unread)\b'
    if ($r.naoLidos -and -not $novo) { continue }
    if ($r.busca) { $base = SemAcento $m.resumo; if (@(Palavras (SemAcento $r.busca) | Where-Object { -not $base.Contains($_) }).Count) { continue } }
    $x = $m.textos
    $q = -1; for ($k = 2; $k -lt $x.Count; $k++) { if ($x[$k] -match '^(\p{L}{3}\.?,? )?\d{1,2}[:/]\d{2}') { $q = $k; break } }
    # De, assunto, data e começo do texto, nessa ordem. Se a tela vier diferente, manda o resumo inteiro.
    if ($q -ge 2) { $saida += @{ id = $m.id; de = $x[0]; assunto = $x[1]; quando = $x[$q]; comeco = Curto (($x | Select-Object -Skip ($q + 1)) -join ' ') 200; naoLido = $novo } }
    else { $saida += @{ id = $m.id; resumo = Curto $m.resumo 400; naoLido = $novo } }
    if ($saida.Count -ge $r.quantidade) { break }
  }
  return @{ itens = $saida; parcial = $true }
}
# Seleciona a mensagem e lê o painel de leitura, com todas as mensagens abertas da conversa.
function LerNovo($r) {
  $lido = ComJanelaPrincipal { param($w)
    $els = @(TelaEmail $w); if ($els.Count -lt 60) { return $null }
    $alvo = @($els | Where-Object { $_.tipo -eq 'ListItem' -and $_.id -eq $r.id })[0]
    if (-not $alvo) { throw 'Essa mensagem não está mais na tela do Outlook. Liste os e-mails de novo.' }
    $sel = $alvo.el.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern)
    $ja = $sel.Current.IsSelected
    $marca = { param($l) (@($l | Where-Object { $_.id -like 'MSG_*_FROM' -or $_.id -like 'CONV_*_SUBJECT' }) | ForEach-Object { $_.id }) -join '|' }
    $antes = & $marca $els
    if (-not $ja) { $sel.Select() }
    $area = Area $els $w
    $anterior = ''
    for ($k = 0; $k -lt 40; $k++) {
      Start-Sleep -Milliseconds 120
      $els = @(Elementos $area)
      $agora = & $marca $els
      $corpos = @($els | Where-Object { $_.tipo -eq 'Document' -and $_.id -like 'UniqueMessageBody*' })
      if (-not $agora -or -not $corpos.Count -or (-not $ja -and $agora -eq $antes)) { continue }
      $textos = @($corpos | ForEach-Object { (@(Elementos $_.el) | Where-Object { $_.tipo -eq 'Text' } | ForEach-Object { $_.nome }) -join "`n" })
      $retrato = $agora + ($textos -join '|')
      if ($retrato -ne $anterior) { $anterior = $retrato; continue } # espera a mensagem terminar de carregar
      $msgs = @(); $cab = @{}; $n = 0; $assunto = ''
      foreach ($e in $els) {
        if ($e.id -like '*_SUBJECT' -and -not $assunto) { $assunto = Limpo $e.nome }
        elseif ($e.id -like 'MSG_*_FROM') { $cab = @{ de = (Limpo $e.nome) -replace '^(De|From): ', '' } }
        elseif ($e.id -like 'MSG_*_TO') { $cab.para = (Limpo $e.nome) -replace '^(Para|To): ', '' }
        elseif ($e.id -like 'MSG_*_DATETIME') { $cab.quando = Limpo $e.nome }
        elseif ($e.tipo -eq 'Document' -and $e.id -like 'UniqueMessageBody*') {
          $cab.texto = Curto (($textos[$n] -replace '[\u034F\u200B-\u200F\u2060\uFEFF\u00AD\uFFFC]', '' -replace "`r`n?", "`n" -replace '[ \t\u00A0]+', ' ' -replace ' ?\n ?', "`n" -replace "\n{3,}", "`n`n").Trim()) 6000
          $msgs += $cab; $cab = @{}; $n++
        }
      }
      return @{ assunto = $assunto; mensagens = @($msgs | Select-Object -First 5) }
    }
    throw 'O texto não abriu. Deixe o painel de leitura do Outlook ligado (Exibir, Layout).'
  }
  if (-not $lido) { throw 'Não consegui ler o Outlook. Deixe a janela principal aberta.' }
  $um = @($lido.mensagens)[0]
  if (@($lido.mensagens).Count -eq 1) { return @{ de = $um.de; para = $um.para; assunto = $lido.assunto; quando = $um.quando; texto = $um.texto } }
  return $lido
}

# Agenda: o Outlook descreve cada compromisso em uma frase e informa quantos carregou no período.
$pt = [Globalization.CultureInfo]'pt-BR'
$RxData = '(\d{1,2})º? de (\p{L}+) de (\d{4})'
function DataDe([string]$s) { $m = [regex]::Matches($s, $RxData); if ($m.Count) { $u = $m[$m.Count - 1]; try { [datetime]::Parse("$($u.Groups[1].Value) $($u.Groups[2].Value.ToLower()) $($u.Groups[3].Value)", $pt) } catch {} } }
$RxHora = "^(.*), (\d{1,2}:\d{2}) \S+ (\d{1,2}:\d{2}), [^,]+, $RxData(?:, (.*))?$"
$RxDiaInteiro = "^(.*), (?:evento de dia inteiro|all day event), (?:.*?)$RxData(?:, (.*))?$"
# "Foram carregados 3 eventos em 1 calendários selecionados, 21–25 de Dezembro de 2026."
function Situacao($els) { @($els | Where-Object { $_.tipo -eq 'Text' -and $_.nome -match '\d+ \w*event\w* .*calend.*\d{4}' })[0].nome }
function Compromissos($els) {
  foreach ($e in $els) {
    if ($e.tipo -ne 'Button' -or $e.id -like 'selectedInterval*') { continue }
    $txt = Limpo $e.nome
    if ($txt -match $RxHora) { $c = @{ assunto = $Matches[1]; hora = $Matches[2].PadLeft(5, '0'); fim = $Matches[3].PadLeft(5, '0'); resto = $Matches[7]; diaInteiro = $false } }
    elseif ($txt -match $RxDiaInteiro) { $c = @{ assunto = $Matches[1]; hora = '00:00'; fim = ''; resto = $Matches[5]; diaInteiro = $true } }
    else { continue }
    $c.dia = DataDe ([regex]::Match($txt.Substring($c.assunto.Length), $RxData).Value)
    $c
  }
}
# Espera o período mudar e os compromissos anunciados aparecerem. Devolve o que houver se o prazo passar.
function EsperarAgenda($w, [string]$diferente) {
  $relogio = [Diagnostics.Stopwatch]::StartNew(); $desde = 0; $reabrir = 900
  while ($relogio.ElapsedMilliseconds -lt 8000) {
    Start-Sleep -Milliseconds 120
    $els = @(Elementos $w); $sit = Situacao $els
    # O Outlook voltou ao Email, por um pedido anterior ou por um clique da pessoa: abre o calendário de novo.
    if ($relogio.ElapsedMilliseconds -gt $reabrir -and ($els | Where-Object { $_.id -eq 'MailList' })) { IrPara $els $BotaoAgenda; $reabrir += 2500; $desde = 0; continue }
    if (-not $sit -or ($sit -eq $diferente -and $relogio.ElapsedMilliseconds -lt 3000)) { continue }
    if (-not $desde) { $desde = $relogio.ElapsedMilliseconds }
    $tem = @(Compromissos $els)
    if ($tem.Count -ge [int][regex]::Match($sit, '\d+').Value -or $relogio.ElapsedMilliseconds - $desde -gt 2500) { return @{ els = $els; sit = $sit; tem = $tem } }
  }
  throw 'O calendário do Outlook demorou demais para carregar.'
}
# Deixa o Outlook como estava: mesma semana, mesma visão e mesma área. Roda depois de a resposta já ter saído.
function Arrumar {
  $a = $script:arrumar; $script:arrumar = $null
  if (-not $a) { return }
  $clicar = { param($teste) for ($k = 0; $k -lt 10; $k++) { $b = @(@(Elementos $a.w) | Where-Object { $_.tipo -eq 'Button' -and (& $teste $_) })[0]; if ($b) { try { Acionar $b.el; return } catch {} }; Start-Sleep -Milliseconds 100 } }
  try {
    # Os botões são recriados a cada troca: procura de novo a cada passo.
    if ($a.semana) { & $clicar { param($e) $e.nome -match '^(Ir para hoje|Go to today)' }; [void](EsperarAgenda $a.w $a.sit) }
    if ($a.visao) { $cod = $a.visao; & $clicar { param($e) $e.id -eq $cod }; try { [void](EsperarAgenda $a.w $a.sit) } catch {} }
    for ($q = 0; $a.email -and $q -lt 4; $q++) {
      try { IrPara @(Elementos $a.w) $BotaoEmail } catch {}
      for ($k = 0; $k -lt 6; $k++) { Start-Sleep -Milliseconds 200; if (@(Elementos $a.w) | Where-Object { $_.id -eq 'MailList' }) { $a.email = $false; break } }
    }
  } catch {} finally { if ($a.minimizar) { [void][Janela]::ShowWindow($a.minimizar, 7) } }
}
function AgendaNovo($r) {
  $hoje = (Get-Date).Date; $ate = $hoje.AddDays($r.dias)
  $res = ComJanelaPrincipal { param($w)
    $els = @(Elementos $w); if ($els.Count -lt 60) { return $null }
    $estavaNoEmail = [bool]($els | Where-Object { $_.id -eq 'MailList' })
    $visao = $null; $mudou = $false; $mexeu = $false
    $clicar = { param($rx) $b = @($p.els | Where-Object { $_.tipo -eq 'Button' -and $_.nome -match $rx })[0]; if ($b) { Acionar $b.el; $b.nome } }
    try {
      if (-not (Situacao $els)) { IrPara $els $BotaoAgenda }
      $p = EsperarAgenda $w ''
      # Dias úteis (2520), semana (2519) e mês (2505). O mês corta a lista do dia, e a de dias úteis esconde o fim de semana.
      $botoes = @{}
      foreach ($e in $p.els) { if ($e.tipo -eq 'Button' -and $e.id -in '2520', '2519', '2505') { $botoes[$e.id] = $e.el; if ("$($e.el.GetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern).Current.ToggleState)" -eq 'On') { $visao = $e.id } } }
      $ultimo = DataDe $p.sit; $primeiro = if ($ultimo) { $ultimo.AddDays($(if ($visao -eq '2520') { -4 } else { -6 })) }
      $cobre = $ultimo -and $primeiro -le $hoje -and $hoje -le $ultimo
      if ($visao -ne '2519' -and -not ($visao -eq '2520' -and $cobre -and $ultimo.AddDays(1) -ge $ate)) {
        if (-not $botoes['2519']) { throw 'Deixe o calendário do Outlook na visão de semana.' }
        Acionar $botoes['2519']; $mudou = $true; $p = EsperarAgenda $w $p.sit
        $ultimo = DataDe $p.sit; $cobre = $ultimo -and $ultimo.AddDays(-6) -le $hoje -and $hoje -le $ultimo
      }
      if (-not $cobre) { $sit = $p.sit; if (& $clicar '^(Ir para hoje|Go to today)') { $p = EsperarAgenda $w $sit } }
      $itens = @(); $faltou = 0; $calendarios = 1
      for ($semana = 0; $semana -lt 6; $semana++) {
        if ($p.sit -match '(\d+) calend') { $calendarios = [Math]::Max($calendarios, [int]$Matches[1]) }
        $faltou += [Math]::Max(0, [int][regex]::Match($p.sit, '\d+').Value - $p.tem.Count)
        foreach ($c in $p.tem) {
          if (-not $c.dia -or $c.dia -lt $hoje -or $c.dia -ge $ate) { continue }
          $local = @("$($c.resto)" -split ', ' | Where-Object { $_ -and $_ -notmatch '^(Busy|Free|Tentative|Away|Working elsewhere|Ocupado|Livre|Provisório|Ausente|Fora do escritório|Trabalhando em outro local)$' }) -join ', '
          $itens += [pscustomobject]@{ ordem = $c.dia + [timespan]$c.hora; assunto = $c.assunto; inicio = $c.dia.ToString('dd/MM/yyyy') + $(if (-not $c.diaInteiro) { ' ' + $c.hora }); fim = $c.fim; local = $local; diaInteiro = $c.diaInteiro }
        }
        $ultimo = DataDe $p.sit
        if (-not $ultimo) { $faltou++; break }
        if ($ultimo.AddDays(1) -ge $ate) { break }
        $sit = $p.sit
        if (-not (& $clicar '(semana seguinte|próxima semana|next week)')) { $faltou++; break }
        $mexeu = $true; $p = EsperarAgenda $w $sit
      }
      $unicos = @($itens | Sort-Object ordem, assunto | Group-Object { "$($_.inicio)|$($_.fim)|$($_.assunto)" } | ForEach-Object { $_.Group[0] })
      return @{ itens = @($unicos | Select-Object -First 50 | ForEach-Object { @{ assunto = $_.assunto; inicio = $_.inicio; fim = $_.fim; local = $_.local; diaInteiro = $_.diaInteiro } }); faltaram = $faltou; calendarios = $calendarios }
    } finally { $script:arrumar = @{ w = $w; sit = $p.sit; semana = $mexeu; visao = $(if ($mudou) { $visao }); email = $estavaNoEmail } }
  }
  if (-not $res) { throw 'Não consegui ler o Outlook. Deixe a janela principal aberta.' }
  return $res
}
function EnviarNovo($r) {
  Add-Type -AssemblyName System.Runtime.WindowsRuntime
  [void][Windows.System.Launcher, Windows.System, ContentType = WindowsRuntime]
  $op = New-Object ([Windows.System.LauncherOptions, Windows.System, ContentType = WindowsRuntime])
  $op.TargetApplicationPackageFamilyName = (Get-AppxPackage Microsoft.OutlookForWindows).PackageFamilyName
  $u = 'mailto:' + ((@($r.para) | ForEach-Object { [uri]::EscapeDataString($_) -replace '%40', '@' }) -join ',') + '?subject=' + [uri]::EscapeDataString($r.assunto) + '&body=' + [uri]::EscapeDataString(($r.texto -replace "`r?`n", "`r`n"))
  if ($u.Length -gt 2000) { throw 'O texto é longo demais para o novo Outlook. Peça uma versão mais curta. Nada foi enviado.' }
  $antes = @(JanelasNovo | ForEach-Object { $_.Current.NativeWindowHandle })
  [void][Windows.System.Launcher]::LaunchUriAsync([uri]$u, $op)
  $igual = { param($a, $b) ($a -replace '\s+', ' ').Trim() -eq ($b -replace '\s+', ' ').Trim() }
  $motivo = 'a janela da mensagem não abriu'
  for ($i = 0; $i -lt 60; $i++) {
    Start-Sleep -Milliseconds 250
    $w = @(JanelasNovo | Where-Object { $_.Current.NativeWindowHandle -notin $antes })
    if ($w.Count -ne 1) { continue }
    # Confere na própria janela: remetente, só os destinatários autorizados, assunto e texto.
    $de = $null; $para = @(); $assunto = $null; $corpo = $null; $botao = @()
    foreach ($e in $w[0].FindAll('Descendants', $Tudo)) {
      $n = [string]$e.Current.Name; $k = Tipo $e
      if ($k -eq 'Edit') {
        $p = $null; $v = if ($e.TryGetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern, [ref]$p)) { [string]$p.Current.Value } else { '' }
        if ($null -eq $assunto -and $n -match '^(Assunto|Subject|Add a subject|Adicionar um assunto)') { $assunto = $v }
        elseif ($n -match '^(Corpo da mensagem|Message body)') { $corpo = $v }
      }
      elseif ($k -eq 'Button' -and $n -match '^(Enviar|Send)$') { $botao += $e }
      elseif ($k -eq 'Button' -and $n -match "^(De|From): .*?($RxEmail)") { $de = $Matches[2] }
      elseif ($k -eq 'Group' -and $null -eq $assunto -and $n -match "<?($RxEmail)>?$") { $para += $Matches[1].ToLower() }
    }
    $para = @($para | Sort-Object -Unique); $quer = @($r.para | ForEach-Object { $_.ToLower() } | Sort-Object -Unique)
    $motivo = if ($botao.Count -ne 1) { 'o botão Enviar não apareceu' }
      elseif ($de -ne $r.de) { 'o remetente é outro' }
      elseif (($para -join ';') -ne ($quer -join ';')) { 'os destinatários não conferem' }
      elseif (-not (& $igual "$assunto" $r.assunto)) { 'o assunto não confere' }
      elseif (-not (($corpo -replace '\s+', ' ').Trim().StartsWith(($r.texto -replace '\s+', ' ').Trim()))) { 'o texto não confere' } # pode haver assinatura depois
    if ($motivo) { continue }
    $id = $w[0].Current.NativeWindowHandle
    if ($Ensaio) { return @{ ensaio = $true } } # a janela fica aberta para a pessoa ver
    $botao[0].GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()
    for ($j = 0; $j -lt 40; $j++) {
      Start-Sleep -Milliseconds 250
      if ($id -notin @(JanelasNovo | ForEach-Object { $_.Current.NativeWindowHandle })) { return @{ confirmado = $true } }
    }
    return @{ confirmado = $false }
  }
  throw "Não enviei: $motivo. Se a janela da mensagem abriu, confira nela."
}

# ---------- Comandos ----------
# Deixa a conexão pronta sem abrir programa nem mexer em janela. "silencioso" diz se dá para ler sem aparecer na tela.
function Aquecer {
  if ($Via -ne 'novo' -and (Get-Process OUTLOOK -ErrorAction SilentlyContinue)) {
    $ol = ObterClassico
    if ($ol) { [void](ListarClassico $ol ([pscustomobject]@{ quantidade = 1; naoLidos = $false; busca = '' })); return @{ classico = $true; silencioso = $true } }
  }
  if ($Via -eq 'classico') { return @{ classico = $true; silencioso = $false } }
  $w = @(JanelasNovo | Where-Object { $_.Current.ClassName -eq 'Outlook Host' } | Sort-Object { $_.Current.Name -notmatch 'Outlook$' })[0]
  if (-not $w -or [Janela]::IsIconic([IntPtr]$w.Current.NativeWindowHandle)) { return @{ classico = $false; silencioso = $false } }
  $els = @(Elementos $w)
  return @{ classico = $false; silencioso = [bool]($els | Where-Object { $_.id -eq 'MailList' }) } # em outra área, listar trocaria a tela
}
function Atender($r) {
  if ($r.acao -eq 'aquecer') { return Aquecer }
  $ol = ObterClassico
  if (-not $ol -and $Via -eq 'classico') { throw 'O Outlook clássico não tem conta configurada.' }
  switch ($r.acao) {
    'conta' {
      if ($ol) { return @{ via = 'classico'; conta = (ContaClassico $ol).SmtpAddress } }
      $c = ContaNovo; if (-not $c) { throw 'Não identifiquei a conta do Outlook.' }
      return @{ via = 'novo'; conta = $c }
    }
    'listar' { if ($ol) { return ListarClassico $ol $r } else { return ListarNovo $r } }
    'ler' { if ($ol) { return LerClassico $ol $r } else { return LerNovo $r } }
    'agenda' { if ($ol) { return AgendaClassico $ol $r } else { return AgendaNovo $r } }
    'contato' { if ($ol) { return ContatoClassico $ol $r } else { return @{ itens = @() } } }
    'enviar' {
      if ($r.via -eq 'classico') { if (-not $ol) { throw 'O Outlook clássico foi fechado. Nada foi enviado.' }; return EnviarClassico $ol $r }
      return EnviarNovo $r
    }
    default { throw 'Ação desconhecida.' }
  }
}

$so7bits = { param($t) [regex]::Replace($t, '[^\x20-\x7E]', { param($m) '\u{0:x4}' -f [int][char]$m.Value }) }
[Console]::Out.WriteLine('{"pronto":true}')
while ($null -ne ($linha = [Console]::In.ReadLine())) {
  if (-not $linha.Trim()) { continue }
  $n = 0
  try { $r = $linha | ConvertFrom-Json; $n = $r.n; $saida = @{ n = $n; ok = $true; dados = (Atender $r) } }
  catch { $saida = @{ n = $n; ok = $false; erro = "$($_.Exception.Message)" } }
  [Console]::Out.WriteLine((& $so7bits (ConvertTo-Json $saida -Depth 6 -Compress)))
  Arrumar
}
