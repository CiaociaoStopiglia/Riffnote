// src/app/lib/admin.js

// Lista de e-mails com privilégios/visual especial de administrador.
export const ADMIN_EMAILS = ['joao.stopiglia4@gmail.com', 'j17duarte@hotmail.com'];
export const FIRST_MEMBER_EMAILS = ['gustavo.v.ferreira12@aluno.senai.br'];

// Quem ajuda a construir o site (sem ser admin) ganha o selo "Colaborador".
export const COLLABORATOR_EMAILS = ['j17duarte@hotmail.com'];

// Contas verificadas: ganham o selo ✓ ao lado do nome no perfil.
// Pra verificar alguém, é só adicionar o e-mail aqui.
export const VERIFIED_EMAILS = ['joao.stopiglia4@gmail.com', 'gustavo.v.ferreira12@aluno.senai.br', 'stopiglia.design@gmail.com'];

export function isAdminEmail(email) {
  return !!email && ADMIN_EMAILS.includes(email);
}

export function isFirstMemberEmail(email) {
  return !!email && FIRST_MEMBER_EMAILS.includes(email);
}

export function isCollaboratorEmail(email) {
  return !!email && COLLABORATOR_EMAILS.includes(email);
}

export function isVerifiedEmail(email) {
  return !!email && VERIFIED_EMAILS.includes(email);
}

export function getProfileBadge(email) {
  if (isAdminEmail(email)) return 'ADM';
  if (isCollaboratorEmail(email)) return 'Colaborador';
  if (isFirstMemberEmail(email)) return 'First Member';
  return null;
}
