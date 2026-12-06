// O formato compartilhado entre o cadastro e a lista de espera. Estava só em
// `models/user.ts`, e passou a viver aqui quando um segundo model precisou da
// mesma regra: duas cópias de uma validação de e-mail divergem sozinhas com o
// tempo, e a que diverge é sempre a que ninguém lembrou de atualizar.
//
// Deliberadamente permissivo. Validar e-mail por expressão regular ao pé da
// letra é um exercício sem fim, e quem diz se o endereço existe é o e-mail que
// chega nele. O que esta checagem impede é o erro de digitação óbvio e o campo
// preenchido com outra coisa.
export const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A coluna `email` é `varchar(254)` nas duas tabelas. Sem um teto na aplicação,
// um endereço mais longo estoura no banco e vira 500, em vez do 400 que o
// formulário sabe exibir.
export const EMAIL_MAX_LENGTH = 254;
