import type { AsciiArt } from '@amdlemos/blocos/ascii/art';

// Catedral de Maringá: cruz, cone com o texto do H1, anel perfurado e a coroa de pregas com treliça.
// Geometria medida numa foto própria de 2014 e simetrizada no eixo da torre; 34 linhas × 38 colunas.
export const catedral: AsciiArt = {
  rows: String.raw`
                   |
                  -+-
                   |
                   |
                   <
                  h1>
                  Um·
                  sit
                 :::::
                 :::::
                e·à·alt
                ura·do·
               seu·traba
               lho.</h1>
               ·amdlemos
              ···Maringá·
              ··<h1>Um·si
             te·à·altura·d
             o·seu·trabalh
             o.</h1>·amdle
            mos···Maringá··
            ·<h1>Um·site·à·
           altura·do·seu·tra
           balho.</h1>·amdle
          mos···Maringá···<h1
          >Um·site·à·altura·d
  /\      o·seu·trabalho.</h1     /\
  /\     --/\-----/\-----/\---    /\
 /|\  /\ --/\-----/\-----/\---/\  /|\
 /|\  /\---/|\---/||\---/|\---/\  /|\
 /||\/|\  /||\   /||\   /||\  /|\/||\
/|||\/||\ /||\  /||||\  /||\ /||\/|||\
/||||/||\/||||\ /||||\ /||||\/||\||||\
/|||/|||\/||||\/||||||\/||||\/|||\|||\
`,
  tones: String.raw`
                   a
                  aaa
                   a
                   a
                   1
                  211
                  211
                  211
                 22222
                 22222
                3221111
                3221111
               322111111
               322111111
               322111111
              32221111111
              32221111111
             3322211111111
             3322211111111
             3322211111111
            332222111111111
            332222111111111
           33222211111111111
           33222211111111111
          3322222111111111111
          3322222111111111111
  11      3322222111111111111     11
  11     331133333113333311333    11
 131  11 33113333311333331133311  121
 131  11333121333123133312133311  121
 1321121  1231   1231   1231  1211221
133211231 1231  123231  1231 123112231
133221231123231 123231 123231123122231
13321232112323112323231123231123212231
`,
};
