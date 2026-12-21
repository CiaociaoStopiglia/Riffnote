#!/bin/sh
# Instalação na Vercel. O pacote `riffo` mora num repositório privado do
# GitHub: o token (variável RIFFO_GITHUB_TOKEN no projeto da Vercel) deixa o
# npm baixar ele, venha o endereço como https ou ssh.
set -e

if [ -z "$RIFFO_GITHUB_TOKEN" ]; then
  echo "Falta a variável RIFFO_GITHUB_TOKEN na Vercel: sem ela não dá pra baixar o riffo." >&2
  exit 1
fi

URL="https://x-access-token:${RIFFO_GITHUB_TOKEN}@github.com/"
git config --global url."$URL".insteadOf "https://github.com/"
git config --global --add url."$URL".insteadOf "ssh://git@github.com/"
git config --global --add url."$URL".insteadOf "git@github.com:"

npm install
npm run riffo
