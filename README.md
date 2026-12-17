# Atualmente estou trabalhando no reprodutor de músicas via web chamado "Songvibe"

## É um reprodutor de músicas e áudios mp3 armazenados no dispositivo, com as opções de pausar e despausar a música, retroceder, avançar, fazer um shuffle (embaralhar a lista de reprodução), ativar o modo repetição da música ou playlist e também conta com a exibição da capa do álbum da música que está tocando.

## As linguagens que estão sendo usadas nesse reprodutor de músicas são as CSS, JavaScript e HTML.

## Fila de reprodução

O painel mostra a faixa atual e as próximas na ordem de reprodução. Selecione uma faixa para tocá-la e use o botão abaixo do painel para mostrar ou ocultar a fila.

O botão de ordem aleatória embaralha as faixas mantendo a atual. O botão de repetição alterna entre desativada, playlist e faixa atual. Com a repetição desativada, a reprodução termina na última faixa.

## Testes

Com Node.js instalado, execute na pasta do projeto:

```sh
node --test tests/player.test.cjs
```

Os testes verificam os caminhos dos arquivos e simulam o DOM e os eventos de áudio. A reprodução e o layout em dispositivos reais devem ser conferidos no navegador.
