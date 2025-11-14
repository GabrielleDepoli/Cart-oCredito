
/* ============================================================
SCRIPT PRINCIPAL - BANCO SENAICRED
============================================================ */
let conta = null;
let movimentacoes = [];
/* ------------------------------------------------------------
Atualiza data e hora no cabeçalho
------------------------------------------------------------ */
function obterDataHoraAtual() {
const agora = new Date();
const data = agora.toLocaleDateString('pt-BR');
const hora = agora.toLocaleTimeString('pt-BR');
return { data, hora, completo: `[${data} ${hora}]` };
}
function atualizarRelogio() {
const { data, hora } = obterDataHoraAtual();
document.getElementById("dataHora").innerHTML = `${data}<br>${hora}`;
}
setInterval(atualizarRelogio, 1000);
atualizarRelogio();
/* ------------------------------------------------------------
Atualiza os textos conforme o tipo de produto
------------------------------------------------------------ */
function atualizarRotulos() {
const tipo = document.getElementById("tipoConta").value;
const btnDepositar = document.getElementById("btnDepositar");
if (tipo === "cartao") {
btnDepositar.innerText = "Pagar Fatura";
} else {
btnDepositar.innerText = "Depositar";
}
}

/* ------------------------------------------------------------
Cria conta ou cartão
------------------------------------------------------------ */
function abrirConta() {
const nome = document.getElementById("nome").value.trim();
const tipo = document.getElementById("tipoConta").value;
if (nome === "") {
alert("Por favor, informe o nome do cliente!");
return;
}
conta = {
nomeCliente: nome,
tipoConta: tipo,
saldo: 0,
ativa: true
};
movimentacoes = [];
movimentacoes.push(`${obterDataHoraAtual().completo} ${tipo === 'cartao' ? 'Cartão de crédito' : 'Conta'}
criada para ${nome}.`);
let mensagem = "";
if (tipo === "cartao") {
conta.limite = 2000;
conta.limiteOriginal = 2000;
conta.saldoDevedor = 0;
mensagem = `💳 Cartão de Crédito criado para <strong>${nome}</strong>!<br>
Limite inicial: <strong>R$ 2.000,00</strong>`;

} else {
mensagem = `✅ ${tipo === "corrente" ? "Conta Corrente" : "Conta Poupança"} criada com sucesso para
<strong>${nome}</strong>.`;
}
document.getElementById("resConta").innerHTML = mensagem;
document.getElementById("nome").disabled = true;
document.getElementById("tipoConta").disabled = true;
document.getElementById("btnAbrir").disabled = true;
habilitarOperacoes(true);
atualizarRotulos();
}
/* ------------------------------------------------------------
Habilita / desabilita botões
------------------------------------------------------------ */
function habilitarOperacoes(estado) {
document.getElementById("btnDepositar").disabled = !estado;
document.getElementById("btnSacar").disabled = !estado;
document.getElementById("btnSaldo").disabled = !estado;
document.getElementById("btnMov").disabled = !estado;
document.getElementById("btnEncerrar").disabled = !estado;
}
/* ------------------------------------------------------------
Função: Depositar (contas) ou Pagar Fatura (cartão)
------------------------------------------------------------ */
function depositar() {
if (!contaAtiva()) return;
// Se for cartão, trata como pagamento de fatura
if (conta.tipoConta === "cartao") {
if (conta.saldoDevedor === 0) {
alert("Nenhuma fatura em aberto!");
return;
}
const valorPagamento = parseFloat(prompt(`Digite o valor que deseja pagar (Fatura: R$
${conta.saldoDevedor.toFixed(2)}):`));
if (isNaN(valorPagamento) || valorPagamento <= 0) {
alert("Valor inválido!");
return;
}
if (valorPagamento > conta.saldoDevedor) {
alert("Você não pode pagar mais do que o valor da fatura!");
return;
}
// Atualiza o saldo devedor e o limite disponível
conta.saldoDevedor -= valorPagamento;
conta.limite += valorPagamento;

movimentacoes.push(`${obterDataHoraAtual().completo} Pagamento de fatura: R$
${valorPagamento.toFixed(2)}`);
let mensagem = "";
if (conta.saldoDevedor === 0) {
conta.limite = conta.limiteOriginal;
mensagem = `<p class='mensagem-verde'>💳 Fatura totalmente quitada!<br>
Limite restaurado: R$ ${conta.limite.toFixed(2)}</p>`;

} else {
mensagem = `<p class='mensagem-verde'>💳 Pagamento parcial realizado!<br>
Novo saldo devedor: R$ ${conta.saldoDevedor.toFixed(2)}<br>
Limite disponível: R$ ${conta.limite.toFixed(2)}</p>`;

}
document.getElementById("resOperacoes").innerHTML = mensagem;
return;
}
// Caso contrário, depósito normal
const valor = parseFloat(prompt("Digite o valor do depósito:"));
if (isNaN(valor) || valor <= 0) {
alert("Valor inválido!");
return;
}
conta.saldo += valor;
movimentacoes.push(`${obterDataHoraAtual().completo} Depósito de R$ ${valor.toFixed(2)}`);
document.getElementById("resOperacoes").innerHTML =
`💰 Depósito realizado! Saldo atual: <strong>R$ ${conta.saldo.toFixed(2)}</strong>`;
}
/* ------------------------------------------------------------
Função: Saque ou Compra (cartão)
------------------------------------------------------------ */
function sacar() {
if (!contaAtiva()) return;
if (conta.tipoConta === "cartao") {
const valorCompra = parseFloat(prompt("Digite o valor da compra com cartão:"));
if (isNaN(valorCompra) || valorCompra <= 0) {
alert("Valor inválido!");
return;
}
if (valorCompra > conta.limite) {
alert("Limite insuficiente!");
return;
}
conta.limite -= valorCompra;
conta.saldoDevedor += valorCompra;
movimentacoes.push(`${obterDataHoraAtual().completo} Compra: R$ ${valorCompra.toFixed(2)}`);
document.getElementById("resOperacoes").innerHTML =
`🛍️ Compra aprovada! Limite restante: <strong>R$ ${conta.limite.toFixed(2)}</strong><br>
Saldo devedor: <strong>R$ ${conta.saldoDevedor.toFixed(2)}</strong>`;
return;
}
// Saque normal
const valor = parseFloat(prompt("Digite o valor do saque:"));
if (isNaN(valor) || valor <= 0) {
alert("Valor inválido!");
return;
}
if (valor > conta.saldo) {
alert("Saldo insuficiente!");
return;
}
conta.saldo -= valor;
movimentacoes.push(`${obterDataHoraAtual().completo} Saque de R$ ${valor.toFixed(2)}`);
document.getElementById("resOperacoes").innerHTML =
`💸 Saque realizado! Saldo atual: <strong>R$ ${conta.saldo.toFixed(2)}</strong>`;
}
/* ------------------------------------------------------------
Ver saldo ou limite
------------------------------------------------------------ */
function verSaldo() {
if (!contaAtiva()) return;

if (conta.tipoConta === "cartao") {
document.getElementById("resOperacoes").innerHTML =
`💳 Limite disponível: <strong>R$ ${conta.limite.toFixed(2)}</strong><br>
Saldo devedor atual: <strong>R$ ${conta.saldoDevedor.toFixed(2)}</strong>`;
} else {
document.getElementById("resOperacoes").innerHTML =
`📊 Saldo atual: <strong>R$ ${conta.saldo.toFixed(2)}</strong>`;
}
}
/* ------------------------------------------------------------
Lista as movimentações
------------------------------------------------------------ */
function listarMovimentos() {
if (!contaAtiva()) return;
if (movimentacoes.length === 0) {
document.getElementById("resOperacoes").innerHTML = "Nenhuma movimentação registrada.";
return;
}
document.getElementById("resOperacoes").innerHTML =
`<strong>📜 Movimentações:</strong><br>${movimentacoes.join("<br>")}`;
}
/* ------------------------------------------------------------
Encerra conta / cartão
------------------------------------------------------------ */
function encerrarConta() {
if (!contaAtiva()) return;
const confirma = confirm("Tem certeza que deseja encerrar este produto?");
if (!confirma) return;
movimentacoes.push(`${obterDataHoraAtual().completo} Produto encerrado.`);
document.getElementById("resOperacoes").innerHTML =
`⚠️ Produto de <strong>${conta.nomeCliente}</strong> encerrado com sucesso!<br><br>
Últimas movimentações:<br>${movimentacoes.join("<br>")}`;
document.getElementById("nome").value = "";
document.getElementById("tipoConta").value = "corrente";
document.getElementById("nome").disabled = false;
document.getElementById("tipoConta").disabled = false;
document.getElementById("btnAbrir").disabled = false;
habilitarOperacoes(false);
conta = null;
movimentacoes = [];
document.getElementById("resConta").innerHTML = "";
document.getElementById("btnDepositar").innerText = "Depositar";
}
/* ------------------------------------------------------------
Verifica se há produto ativo
------------------------------------------------------------ */
function contaAtiva() {
if (!conta || !conta.ativa) {
alert("Nenhum produto ativo! Abra uma nova conta ou cartão primeiro.");
return false;
}
return true;
}
