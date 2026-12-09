MUSICA EM DEGRAUS | 1.0
1. Extraia o ZIP. Abra index.html para experimentar (offline PWA exige HTTP/HTTPS).
2. No Cloudflare Dashboard, abra Workers & Pages, crie um projeto Pages por upload direto e envie a pasta extraida contendo index.html na raiz. Publique.
3. Abra o endereco pages.dev gerado. No Chrome/Edge use Instalar aplicativo quando disponivel; no Safari iOS use Compartilhar > Adicionar a Tela de Inicio.
4. Para testar localmente: python -m http.server 8000, depois http://localhost:8000.
5. Dois perfis locais independentes. Apelidos e conclusoes ficam no localStorage; limpar dados do navegador apaga progresso. Sem sincronizacao ou login. Audio sintetizado, nao amostras de piano. Atividades praticas com palmas e instrumento sao supervisionadas pelo professor, nao avaliadas pelo microfone.
6. Para atualizar, altere os arquivos e incremente CACHE em sw.js antes de republicar.
