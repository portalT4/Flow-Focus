# Flow Focus

[![English](https://img.shields.io/badge/README--English-1f6feb?style=flat-square)](../README.md)
[![Русский](https://img.shields.io/badge/README--%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f6feb?style=flat-square)](README.ru.md)
[![中文](https://img.shields.io/badge/README--%E4%B8%AD%E6%96%87-1f6feb?style=flat-square)](README.zh.md)
[![Español](https://img.shields.io/badge/README--Espa%C3%B1ol-1f6feb?style=flat-square)](README.es.md)
[![हिन्दी](https://img.shields.io/badge/README--%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80-1f6feb?style=flat-square)](README.hi.md)
[![العربية](https://img.shields.io/badge/README--%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-1f6feb?style=flat-square)](README.ar.md)
[![Português](https://img.shields.io/badge/README--Portugu%C3%AAs-1f6feb?style=flat-square)](README.pt.md)
[![Français](https://img.shields.io/badge/README--Fran%C3%A7ais-1f6feb?style=flat-square)](README.fr.md)

[![Apoiar o projeto — CloudTips](https://img.shields.io/badge/Apoiar%20o%20projeto-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Canal do Telegram — @X3aBapkaTriangle](https://img.shields.io/badge/Canal%20do%20Telegram-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

Um temporizador para quem tem dificuldade em começar a trabalhar. Sua função é ajudar você a entrar em estado de fluxo, dar um tempo inicial para começar a trabalhar e depois continuar até se cansar.

## Por que não Pomodoro?

O Pomodoro é feito para pessoas que lidam facilmente tanto com o trabalho quanto com a pausa obrigatória. Se a pessoa é desatenta ou tem pouca concentração, em 25 minutos ela pode estar apenas entrando no ritmo de trabalho e, no intervalo, perder o ritmo imediatamente, distrair-se e não conseguir voltar ao trabalho.

O Flow Focus funciona de outra forma. Depois de uma sessão, o aplicativo não decide nada sozinho: há a escolha de continuar, se você conseguiu entrar no ritmo, fazer um intervalo ou terminar. Nada começa automaticamente. «Continuar» adiciona mais uma sessão, e assim você pode seguir até decidir descansar.

Começar costuma ser mais difícil do que o próprio trabalho. Por isso, a sessão padrão é curta, de 15 minutos: um período fácil de começar e, ao mesmo tempo, suficiente para se envolver na tarefa.

## O que inclui

- **Sessão de foco.** 15 minutos por padrão, predefinições de 5 a 45 minutos e duração personalizada de 15 segundos a 3 horas.
- **Escolha após a sessão.** Continuar, fazer um intervalo ou terminar. Nada começa sozinho.
- **Pausa.** Sem limite ou com temporizador de 1, 3, 5, 10 ou 15 minutos; o tempo da sessão não passa.
- **Intervalo.** Predefinições de 5 a 45 minutos e duração personalizada, 30 minutos por padrão. É ativado no topo pela aba «Intervalo», como no Pomofocus, e pode ser encerrado a qualquer momento.
- **Som.** Sinal de término à escolha (alarme, sino, tigela, madeira, sinal), ruído de fundo (chuva, café, marrom, branco) com volume separado e sons curtos de clique. Por padrão — um toque duplo e curto de sino (CC0, ~2 s), não síntese. O sinal não se perde em uma aba em segundo plano: o momento do término é agendado diretamente no mecanismo de áudio e duplicado por um temporizador em um web worker; se o navegador congelou o som, o toque é recuperado ao voltar à aba. Tudo fica em `assets/audio` e funciona offline; origens e licenças estão em `assets/audio/CREDITS.md`.
- **Tarefas.** Uma lista com minutos de trabalho. A tarefa ativa é escolhida com um clique, e os minutos de foco são atribuídos a ela. As tarefas são numeradas por prioridade (1 no topo) e reordenadas arrastando a alça; o tempo gasto pode ser redefinido em uma tarefa ou em todas.
- **Estatísticas.** Sessões e minutos de hoje, gráfico dos últimos sete dias, melhor sequência, dias consecutivos, totais e exportação para CSV. Os dados ficam no localStorage e não são enviados a lugar nenhum.
- **Recuperação.** O estado sobrevive a uma recarga: você pode fechar a aba no meio de uma sessão ou pausa.
- **Aparência e idioma.** Oito temas e oito idiomas de interface, alternados pelo botão «Design».

## Apoiar o projeto

O Flow Focus é gratuito: sem cadastro, sem anúncios e sem versão paga. Se o temporizador ajuda, você pode apoiar o autor com qualquer valor pelo CloudTips:

[![Apoiar o projeto — CloudTips](https://img.shields.io/badge/Apoiar%20o%20projeto-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Canal do Telegram — @X3aBapkaTriangle](https://img.shields.io/badge/Canal%20do%20Telegram-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

Site do projeto: **https://portalT4.github.io/Flow-Focus/**. Notícias do projeto e notas de desenvolvimento no [canal do Telegram](https://t.me/X3aBapkaTriangle).

## Licença

O código é distribuído sob a licença MIT — veja `LICENSE`. Os sons em `assets/audio` são CC0/domínio público; os detalhes estão em `assets/audio/CREDITS.md`.
