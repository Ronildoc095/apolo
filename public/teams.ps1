# Auxiliar do Teams: fica aberto e responde uma linha JSON para cada linha JSON recebida.
# Usa o Teams já aberto e conectado, pela acessibilidade do Windows (UI Automation). Sem Graph, sem capturas de tela.
param(
  [switch]$Ensaio # escreve e confere a mensagem, mas apaga em vez de enviar
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
Add-Type @"
using System;using System.Collections.Generic;using System.Runtime.InteropServices;
public class Janela{
 [DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int c);
 [DllImport("user32.dll")]public static extern bool IsIconic(IntPtr h);
 [DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);
 [StructLayout(LayoutKind.Sequential)]public struct Tecla{public ushort vk;public ushort scan;public uint flags;public uint time;public IntPtr extra;}
 [StructLayout(LayoutKind.Explicit,Size=40)]public struct Entrada{[FieldOffset(0)]public uint tipo;[FieldOffset(8)]public Tecla t;}
 [DllImport("user32.dll",SetLastError=true)]static extern uint SendInput(uint n,Entrada[] i,int s);
 static Entrada E(ushort vk,ushort sc,uint f){var x=new Entrada();x.tipo=1;x.t.vk=vk;x.t.scan=sc;x.t.flags=f;return x;}
 static bool Mandar(IntPtr h,List<Entrada> l){return GetForegroundWindow()==h&&SendInput((uint)l.Count,l.ToArray(),40)==l.Count;}
 // Digita em blocos curtos e para se a janela sair da frente. Quebra de linha é Shift+Enter: Enter sozinho enviaria.
 public static bool Digitar(IntPtr h,string s){
  var l=new List<Entrada>();
  for(int i=0;i<s.Length;i++){char c=s[i];
   if(c=='\n'){l.Add(E(0x10,0,0));l.Add(E(0x0D,0,0));l.Add(E(0x0D,0,2));l.Add(E(0x10,0,2));}
   else{l.Add(E(0,c,4));l.Add(E(0,c,6));}
   if((l.Count>=60&&!char.IsHighSurrogate(c))||i==s.Length-1){if(!Mandar(h,l))return false;l.Clear();System.Threading.Thread.Sleep(8);}
  }
  return true;}
 public static bool Limpar(IntPtr h){return Mandar(h,new List<Entrada>{E(0x11,0,0),E(0x41,0,0),E(0x41,0,2),E(0x11,0,2),E(0x2E,0,0),E(0x2E,0,2)});}
}
"@
$UIA = [System.Windows.Automation.AutomationElement]
$Tudo = [System.Windows.Automation.Condition]::TrueCondition
$PInvocar = [System.Windows.Automation.InvokePattern]::Pattern
$PSelecionar = [System.Windows.Automation.SelectionItemPattern]::Pattern
$PExpandir = [System.Windows.Automation.ExpandCollapsePattern]::Pattern
$PTexto = [System.Windows.Automation.TextPattern]::Pattern
# Uma leitura só traz nome e identificador de todos os elementos: perguntar um a um seria dezenas de vezes mais lento.
$Lote = New-Object System.Windows.Automation.CacheRequest
$Lote.TreeFilter = [System.Windows.Automation.Automation]::RawViewCondition
foreach ($prop in $UIA::NameProperty, $UIA::AutomationIdProperty, $UIA::ControlTypeProperty) { $Lote.Add($prop) }

function Limpo([string]$s) { ($s -replace '[\u034F\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u00AD]', '' -replace '\s+', ' ').Trim() }
function Curto([string]$s, [int]$n) { if ($s.Length -gt $n) { $s.Substring(0, $n) + '…' } else { $s } }
function SemAcento([string]$s) { ((Limpo $s).Normalize('FormD') -replace '\p{M}', '').ToLower() }
function Elementos($raiz) {
  $Lote.Push()
  try { $achados = $raiz.FindAll('Descendants', $Tudo) } finally { $Lote.Pop() }
  foreach ($el in $achados) { if (-not $el.Cached.ControlType) { continue } # sumiu da tela durante a leitura
    [pscustomobject]@{ el = $el; id = [string]$el.Cached.AutomationId; nome = [string]$el.Cached.Name; tipo = $el.Cached.ControlType.ProgrammaticName.Substring(12) } }
}

# ---------- Janela e conversas ----------
function JanelaTeams {
  foreach ($proc in Get-Process ms-teams -ErrorAction SilentlyContinue) {
    $cond = New-Object System.Windows.Automation.PropertyCondition($UIA::ProcessIdProperty, $proc.Id)
    foreach ($jan in $UIA::RootElement.FindAll('Children', $cond)) {
      # Reuniões e conversas destacadas têm janela própria; a principal é a que tem a barra de aplicativos.
      if ($jan.Current.ClassName -ne 'TeamsWebView') { continue }
      for ($i = 0; $i -lt 8; $i++) {
        $els = @(Elementos $jan)
        if ($els | Where-Object { $_.id -eq 'idna-me-control-avatar-trigger' }) { return $jan }
        if ($els.Count -gt 60) { break }
        Start-Sleep -Milliseconds 200 # a primeira leitura só liga a acessibilidade
      }
    }
  }
}
# Mostra a janela sem tomar o foco enquanto lê; se estava minimizada, minimiza de novo.
function ComTeams([scriptblock]$usar) {
  $minimizadas = @()
  foreach ($proc in Get-Process ms-teams -ErrorAction SilentlyContinue) {
    $alca = $proc.MainWindowHandle
    if ($alca -ne [IntPtr]::Zero -and [Janela]::IsIconic($alca)) { [void][Janela]::ShowWindow($alca, 4); $minimizadas += $alca }
  }
  try {
    if (-not $script:jan) { $script:jan = JanelaTeams }
    else { try { [void]$script:jan.Current.Name } catch { $script:jan = JanelaTeams } }
    for ($i = 0; $script:jan -and $minimizadas.Count -and $i -lt 25 -and @(Elementos $script:jan).Count -lt 60; $i++) { Start-Sleep -Milliseconds 100 }
    if (-not $script:jan) { throw 'Não achei a janela principal do Teams. Abra o Teams neste computador.' }
    return & $usar
  } finally { foreach ($alca in $minimizadas) { [void][Janela]::ShowWindow($alca, 7) } }
}
function Conversas {
  $els = @(Elementos $script:jan)
  if (-not ($els | Where-Object { $_.id -like 'title-chat-list-item_*' })) { IrParaChat; $els = @(Elementos $script:jan) }
  $lista = @()
  for ($i = 0; $i -lt $els.Count; $i++) {
    if ($els[$i].id -notlike 'title-chat-list-item_*') { continue }
    $id = $els[$i].id.Substring(21); $item = $null
    for ($j = $i; $j -ge 0; $j--) { if ($els[$j].tipo -eq 'TreeItem') { $item = $els[$j]; break } }
    $titulo = ''; $quando = ''; $resto = @()
    for ($j = $i + 1; $j -lt $els.Count -and $els[$j].tipo -ne 'TreeItem' -and $els[$j].id -notlike 'chat-header-*' -and $els[$j].tipo -ne 'StatusBar'; $j++) {
      $nome = Limpo $els[$j].nome
      if (-not $nome -or $els[$j].tipo -ne 'Text') { continue }
      if (-not $titulo) { $titulo = $nome } elseif (-not $quando -and $nome -match '^(\d{1,2}[:/]\d{2}|Ontem|Yesterday)') { $quando = $nome } else { $resto += $nome }
    }
    if ($lista | Where-Object { $_.id -eq $id }) { continue } # favorita e recente ao mesmo tempo
    $lista += [pscustomobject]@{ id = $id; nome = $titulo; quando = $quando; previa = Curto ($resto -join ' ') 200; naoLida = (Limpo $item.nome) -match '(?i)\b(não lid[ao]s?|unread)\b'; item = $item.el }
  }
  return $lista
}
function IrParaChat {
  $botao = @(Elementos $script:jan) | Where-Object { $_.tipo -eq 'Button' -and $_.nome -match '^Chat\b' } | Select-Object -First 1
  if (-not $botao) { throw 'Não encontrei a área de Chat do Teams.' }
  $botao.el.GetCurrentPattern($PInvocar).Invoke()
  for ($i = 0; $i -lt 30; $i++) { Start-Sleep -Milliseconds 100; if (@(Elementos $script:jan) | Where-Object { $_.id -like 'title-chat-list-item_*' }) { return } }
}
function Aberta($els) { $cab = @($els | Where-Object { $_.id -like 'chat-header-*' })[0]; if ($cab) { $cab.id.Substring(12) } }
function Abrir([string]$id) {
  $els = @(Elementos $script:jan)
  if ((Aberta $els) -eq $id) { return $els }
  $alvo = @(Conversas | Where-Object { $_.id -eq $id })[0]
  if (-not $alvo) { throw 'Essa conversa não está mais na lista do Teams.' }
  $padrao = $null
  if ($alvo.item.TryGetCurrentPattern($PInvocar, [ref]$padrao)) { $padrao.Invoke() } else { $alvo.item.GetCurrentPattern($PSelecionar).Select() }
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 100
    $els = @(Elementos $script:jan)
    if ((Aberta $els) -eq $id -and ($els | Where-Object { $_.id -like 'new-message-*' })) { return $els }
  }
  throw 'A conversa não abriu no Teams.'
}

# ---------- Mensagem ----------
function Caixa { @(Elementos $script:jan) | Where-Object { $_.tipo -eq 'Edit' -and $_.id -like 'new-message-*' } | Select-Object -First 1 }
# O texto de exemplo ("Digite uma mensagem") é o próprio nome da caixa.
# Com $cx, relê só a caixa: varrer a janela inteira várias vezes por segundo atrasa a atualização da própria tela.
function TextoCaixa($cx) { if (-not $cx) { $cx = Caixa }; if (-not $cx) { return $null }; $lido = ($cx.el.GetCurrentPattern($PTexto).DocumentRange.GetText(20000) -replace "`r`n?", "`n").Trim(); if ($lido -eq $cx.nome.Trim()) { '' } else { $lido } }
# Só devolve o foco depois que o Teams processou as teclas: antes disso, elas cairiam em outro programa.
function LimparCaixa($alca) {
  for ($k = 0; $k -lt 3; $k++) {
    if (-not [Janela]::Limpar($alca)) { return $false }
    $cx = Caixa
    for ($i = 0; $i -lt 8; $i++) { Start-Sleep -Milliseconds 100; if ((TextoCaixa $cx) -eq '') { Start-Sleep -Milliseconds 100; if ((TextoCaixa) -eq '') { return $true } } }
  }
  return $false
}
function Enviar($r) {
  $anterior = [Janela]::GetForegroundWindow()
  $alca = [IntPtr]$script:jan.Current.NativeWindowHandle
  [void](Abrir $r.id)
  if (TextoCaixa) { throw 'Já há um rascunho nessa conversa do Teams. Envie ou apague o rascunho primeiro. Nada foi enviado.' }
  $texto = ($r.texto -replace "`r`n?", "`n").Trim()
  try {
    $pronta = $false
    for ($i = 0; $i -lt 30 -and -not $pronta; $i++) {
      if ([Janela]::GetForegroundWindow() -ne $alca) { [void][Janela]::SetForegroundWindow($alca) }
      $cx = Caixa; if ($cx) { try { $cx.el.SetFocus() } catch {} }
      Start-Sleep -Milliseconds 80
      # "ck-focused" é o próprio editor dizendo que recebe texto.
      $cx = Caixa; $pronta = $cx -and $cx.el.Current.ClassName -match 'ck-focused' -and [Janela]::GetForegroundWindow() -eq $alca
    }
    if (-not $pronta) { throw 'O Teams não veio para a frente. Nada foi enviado.' }
    $inteiro = [Janela]::Digitar($alca, $texto)
    $igual = { param($a, $b) ($a -replace '\s+', ' ').Trim() -ceq ($b -replace '\s+', ' ').Trim() }
    # Depois de um texto longo, o Teams leva até uns 3 s para informar o que está na caixa.
    $parado = 0; $tamanho = -1
    while ($inteiro -and $parado -lt $(if ($texto.Length -gt 200) { 60 } else { 25 })) {
      Start-Sleep -Milliseconds 100
      $lido = TextoCaixa $cx
      if (& $igual "$lido" $texto) { break }
      if ("$lido".Length -eq $tamanho) { $parado++ } else { $parado = 0; $tamanho = "$lido".Length }
    }
    if (-not (& $igual "$lido" $texto)) { $lido = TextoCaixa }
    $els = @(Elementos $script:jan)
    $botao = @($els | Where-Object { $_.tipo -eq 'Button' -and $_.nome -match '^(Enviar|Send)\b' })
    # Confere tudo de novo na própria tela antes de enviar: conversa, texto inteiro e um único botão.
    if (-not $inteiro -or -not (& $igual "$lido" $texto) -or (Aberta $els) -ne $r.id -or $botao.Count -ne 1) {
      Start-Sleep -Milliseconds 1000 # a leitura pode estar atrasada
      $limpou = LimparCaixa $alca
      throw ('O texto na tela não ficou igual ao autorizado. Nada foi enviado.' + $(if (-not $limpou) { ' Confira se sobrou um rascunho na conversa.' }))
    }
    if ($Ensaio) { return @{ ensaio = $true; limpo = (LimparCaixa $alca) } }
    $antes = @($els | Where-Object { $_.id -match '^content-\d+$' } | ForEach-Object { $_.id })
    $botao[0].el.GetCurrentPattern($PInvocar).Invoke()
    # Só confirma quando a mensagem aparece na conversa com o estado "Enviada" do próprio Teams.
    for ($i = 0; $i -lt 60; $i++) {
      Start-Sleep -Milliseconds 80
      $els = @(Elementos $script:jan)
      $nova = @($els | Where-Object { $_.id -match '^content-\d+$' -and $antes -notcontains $_.id } | Select-Object -Last 1)[0]
      if ($nova -and ($els | Where-Object { $_.id -eq "read-status-icon-$($nova.id.Substring(8))" -and $_.nome -match '^(Enviad|Entregue|Vist|Sent|Delivered|Seen)' })) { return @{ confirmado = $true } }
    }
    return @{ confirmado = $false }
  } finally { if ($anterior -ne $alca) { [void][Janela]::SetForegroundWindow($anterior) } }
}

# ---------- Leitura ----------
function Ler($r) {
  $els = Abrir $r.id
  for ($i = 0; $i -lt 10 -and -not ($els | Where-Object { $_.id -match '^content-\d+$' }); $i++) { Start-Sleep -Milliseconds 100; $els = @(Elementos $script:jan) }
  $autores = @{}; $ultimo = ''; $itens = @()
  for ($i = 0; $i -lt $els.Count; $i++) {
    if ($els[$i].id -match '^author-(\d+)$') {
      for ($j = $i; $j -lt [Math]::Min($i + 4, $els.Count); $j++) { if ($els[$j].nome) { $autores[$Matches[1]] = Limpo $els[$j].nome; break } }
    }
    if ($els[$i].id -notmatch '^content-(\d+)$') { continue }
    $n = $Matches[1]
    $texto = $els[$i].nome
    if (-not (Limpo $texto)) { $texto = (@(Elementos $els[$i].el) | Where-Object { $_.nome -and $_.tipo -in 'Text', 'Image', 'Hyperlink' } | ForEach-Object { $_.nome } | Select-Object -Unique) -join ' ' }
    if ($autores[$n]) { $ultimo = $autores[$n] } # mensagens seguidas da mesma pessoa mostram o nome uma vez
    # O identificador é a hora do servidor: vale mesmo com o relógio do computador errado.
    $quando = [DateTimeOffset]::FromUnixTimeMilliseconds([long]$n).ToLocalTime().ToString('dd/MM/yyyy HH:mm')
    $itens += @{ de = $ultimo; quando = $quando; texto = Curto (Limpo $texto) 2000 }
  }
  return @{ itens = @($itens | Select-Object -Last $r.quantidade) }
}

# ---------- Comandos ----------
function Atender($r) {
  switch ($r.acao) {
    # Prepara a leitura sem mexer na janela. "silencioso" diz se dá para listar sem aparecer na tela.
    'aquecer' {
      $visiveis = @(Get-Process ms-teams -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero -and -not [Janela]::IsIconic($_.MainWindowHandle) })
      if ($visiveis.Count) { $script:jan = JanelaTeams }
      return @{ silencioso = [bool]($visiveis.Count -and $script:jan -and (@(Elementos $script:jan) | Where-Object { $_.id -like 'chat-header-*' })) }
    }
    'conversas' {
      $lista = @(ComTeams { Conversas })
      if ($r.naoLidas) { $lista = @($lista | Where-Object { $_.naoLida }) }
      if ($r.busca) { $alvo = SemAcento $r.busca; $lista = @($lista | Where-Object { (SemAcento "$($_.nome) $($_.previa)").Contains($alvo) }) }
      return @{ itens = @($lista | Select-Object -First $r.quantidade | ForEach-Object { @{ id = $_.id; nome = $_.nome; quando = $_.quando; previa = $_.previa; naoLida = $_.naoLida } }) }
    }
    'ler' { return ComTeams { Ler $r } }
    'enviar' { return ComTeams { Enviar $r } }
    default { throw 'Ação desconhecida.' }
  }
}

$so7bits = { param($txt) [regex]::Replace($txt, '[^\x20-\x7E]', { param($m) '\u{0:x4}' -f [int][char]$m.Value }) }
[Console]::Out.WriteLine('{"pronto":true}')
while ($null -ne ($linha = [Console]::In.ReadLine())) {
  if (-not $linha.Trim()) { continue }
  $n = 0
  try { $pedido = $linha | ConvertFrom-Json; $n = $pedido.n; $saida = @{ n = $n; ok = $true; dados = (Atender $pedido) } }
  catch { $saida = @{ n = $n; ok = $false; erro = "$($_.Exception.Message)" } }
  [Console]::Out.WriteLine((& $so7bits (ConvertTo-Json $saida -Depth 6 -Compress)))
}
