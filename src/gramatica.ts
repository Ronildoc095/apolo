// Palavras que o reconhecimento local tenta distinguir do nome de ativação.
// Só com o nome, qualquer som parecido vira o nome. Com concorrentes, a conversa comum cai nelas.
const COMUNS = `
a o e é de do da dos das em no na nos nas um uma uns umas que se por para pra pro com sem mas ou como mais menos muito muita muitos muitas pouco já
ainda também só até quando onde quem qual porque então agora hoje ontem amanhã depois antes sempre nunca aqui ali lá isso isto esse essa este esta
aquele aquela ele ela eles elas eu você vocês nós gente me te lhe meu minha meus minhas seu sua seus suas nosso nossa não sim tá está estão estava foi
fui era ser são sou tem tinha ter tenho vai vou vamos ir indo vem vir veio fazer faz fez feito fazendo dizer disse falar falou fala falei ver viu vi
olha olhar saber sabe sei querer quer quero poder pode posso podia dar deu dá dei ficar ficou fica achar acho achei pegar pegou pega passar passou
passa colocar chegar chegou sair saiu comprar comprei comprou pagar mandar mandou mandei pedir pediu precisa preciso trabalhar trabalho casa carro rua
cidade dia noite hora horas semana mês ano tempo vez vezes coisa coisas pessoa pessoas homem mulher filho filha irmão irmã pai mãe amigo amiga cliente
empresa reunião relatório projeto dinheiro preço conta banco loja mercado comida almoço jantar café água arroz feijão carne pão bolo leite cerveja
jogo time gol bola filme música telefone celular computador mensagem senha arquivo foto internet site grande pequeno bom boa bem mal melhor pior novo
nova velho velha primeiro último outro outra outros todos todas todo toda tudo nada algo alguém ninguém cada mesmo mesma dois duas três quatro cinco
seis sete oito nove dez cem mil porta mesa cadeira sofá sala quarto cozinha trânsito estrada viagem escola aula aulas criança crianças médico hospital
problema parte lado lugar vida mundo país governo nome verdade ideia certo certa errado claro obrigado obrigada favor oi olá tchau pois né aí daí
assim embora demais quase talvez sobre entre contra desde durante enquanto
`.trim().split(/\s+/);

function distancia(a: string, b: string): number {
  let anterior = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const atual = [i];
    for (let j = 1; j <= b.length; j++) atual.push(Math.min(anterior[j]! + 1, atual[j - 1]! + 1, anterior[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)));
    anterior = atual;
  }
  return anterior[b.length]!;
}

/** Nome + palavras comuns + as 60 palavras do vocabulário mais parecidas com o nome. */
export function montarGramatica(nome: string, vocabulario: Set<string>): string[] {
  const parecidas: Array<[number, string]> = [];
  for (const p of vocabulario) {
    if (p === nome || Math.abs(p.length - nome.length) > 2) continue;
    const d = distancia(p, nome);
    if (d <= 2) parecidas.push([d, p]);
  }
  parecidas.sort((a, b) => a[0] - b[0]);
  return [...new Set([nome, ...COMUNS.filter((p) => vocabulario.has(p)), ...parecidas.slice(0, 60).map(([, p]) => p), "[unk]"])];
}
