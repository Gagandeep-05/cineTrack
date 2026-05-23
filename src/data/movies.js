// src/data/movies.js
// Real TMDB poster + backdrop URLs for demo content
// Poster base:   https://image.tmdb.org/t/p/w342{poster_path}
// Backdrop base: https://image.tmdb.org/t/p/original{backdrop_path}

const P = 'https://image.tmdb.org/t/p/w342'
const B = 'https://image.tmdb.org/t/p/original'

export const DEMO_MOVIES = [
  {
    _id:'d1', title:'Oppenheimer', genre:'Drama', rating:8.9, status:'watched', releaseYear:2023,
    poster:    `${P}/rktDFPbfHfUbArZ6OOOKsXcv0Bm.jpg`,
    backdrop:  `${B}/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg`,
    overview: 'The story of J. Robert Oppenheimer and the Manhattan Project.',
  },
  {
    _id:'d2', title:'Dune: Part Two', genre:'Sci-Fi', rating:8.5, status:'watched', releaseYear:2024,
    poster:    `${P}/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg`,
    backdrop:  `${B}/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg`,
    overview: 'Paul Atreides unites with Chani and the Fremen.',
  },
  {
    _id:'d3', title:'The Dark Knight', genre:'Action', rating:9.0, status:'watched', releaseYear:2008,
    poster:    `${P}/qJ2tW6WMUDux911r6m7haRef0WH.jpg`,
    backdrop:  `${B}/hqkIcbrOHL86UncnHIsHVcVmzue.jpg`,
    overview: 'Batman faces his greatest challenge as the Joker unleashes chaos.',
  },
  {
    _id:'d4', title:'Parasite', genre:'Drama', rating:8.6, status:'watched', releaseYear:2019,
    poster:    `${P}/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg`,
    backdrop:  `${B}/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg`,
    overview: 'Greed and class discrimination threaten a symbiotic relationship between two families.',
  },
  {
    _id:'d5', title:'Inception', genre:'Sci-Fi', rating:8.8, status:'watching', releaseYear:2010,
    poster:    `${P}/edv5CZvWj09upOsy2Y6IwDhK8bt.jpg`,
    backdrop:  `${B}/s2bT29y0ngXxxu2IA8AOzzXTRhd.jpg`,
    overview: 'A thief who steals corporate secrets through dream-sharing technology.',
  },
  {
    _id:'d6', title:'Past Lives', genre:'Romance', rating:8.1, status:'watched', releaseYear:2023,
    poster:    `${P}/k3waqVXeZCqnRAfBUkN9ZfNyHvD.jpg`,
    backdrop:  `${B}/gb4TcW2HHF29R3xGiVnuEsAb3pB.jpg`,
    overview: 'Two childhood sweethearts face their past and future over 20 years.',
  },
  {
    _id:'d7', title:'Poor Things', genre:'Fantasy', rating:8.0, status:'plan_to_watch', releaseYear:2023,
    poster:    `${P}/kCGlIMHnOm8JPXEOy0KTTLNF2Vl.jpg`,
    backdrop:  `${B}/bQS43HSRMgDkMmtVIHs7iVfRxac.jpg`,
    overview: 'The incredible tale of Bella Baxter, brought back to life.',
  },
  {
    _id:'d8', title:'Killers of the Flower Moon', genre:'Western', rating:7.8, status:'plan_to_watch', releaseYear:2023,
    poster:    `${P}/dB6Krk806zeqd0YoiQxtpQBynd6.jpg`,
    backdrop:  `${B}/1X7vow16X7CnCoexXh4H4F2yDJv.jpg`,
    overview: 'Members of the Osage Nation are murdered after oil is discovered.',
  },
  {
    _id:'d9', title:'The Batman', genre:'Action', rating:7.9, status:'watched', releaseYear:2022,
    poster:    `${P}/74xTEgt7R36Fpooo50r9T25onhq.jpg`,
    backdrop:  `${B}/5P8SmMkueQZNoYL1otS4h8qPoBo.jpg`,
    overview: 'Batman ventures into Gotham\'s criminal underworld.',
  },
  {
    _id:'d10', title:'Interstellar', genre:'Sci-Fi', rating:8.7, status:'plan_to_watch', releaseYear:2014,
    poster:    `${P}/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg`,
    backdrop:  `${B}/pbrkL804TRoHFNr8bEuDJM2wkSf.jpg`,
    overview: 'A team of explorers travel through a wormhole in space.',
  },
  {
    _id:'d11', title:'Everything Everywhere All At Once', genre:'Comedy', rating:7.9, status:'watched', releaseYear:2022,
    poster:    `${P}/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg`,
    backdrop:  `${B}/jKuDyqS7vI95L3jERmAzcTBUmvv.jpg`,
    overview: 'A middle-aged Chinese immigrant is swept up in a multiverse adventure.',
  },
  {
    _id:'d12', title:'Tár', genre:'Drama', rating:7.8, status:'watched', releaseYear:2022,
    poster:    `${P}/ajKRSLRJQSen3TYMvj4BSTOFQqb.jpg`,
    backdrop:  `${B}/bW8LbgO4MZUE85BrKaTal4Lg7dq.jpg`,
    overview: 'A world-renowned conductor faces the consequences of her actions.',
  },
  {
    _id:'d13', title:'The Zone of Interest', genre:'Drama', rating:7.4, status:'plan_to_watch', releaseYear:2023,
    poster:    `${P}/hUu9zyZmKudrfFHMpXbzZtbMqtG.jpg`,
    backdrop:  `${B}/o9iJAABxPiaFGR37PHXB9x3GlXi.jpg`,
    overview: 'The commandant of Auschwitz and his wife build a dream life beside the camp.',
  },
  {
    _id:'d14', title:'Maestro', genre:'Drama', rating:6.9, status:'watched', releaseYear:2023,
    poster:    `${P}/qEH7GOXKZ0AEHBGBW8n7ABQMYQe.jpg`,
    backdrop:  `${B}/mFCe5M0ZKiRzAMXzKDi3pjsykMl.jpg`,
    overview: 'A biopic about the life of conductor Leonard Bernstein.',
  },
  {
    _id:'d15', title:'Priscilla', genre:'Drama', rating:7.0, status:'plan_to_watch', releaseYear:2023,
    poster:    `${P}/rTbMNsSlVc9C1mmNOFIiMLOz5Hn.jpg`,
    backdrop:  `${B}/8HdM21jqMcrMZUniw6mroJfBjUf.jpg`,
    overview: 'Elvis and Priscilla Presley\'s relationship seen through her eyes.',
  },
  {
    _id:'d16', title:'Society of the Snow', genre:'Drama', rating:7.9, status:'watched', releaseYear:2023,
    poster:    `${P}/2e853FDVSIso600RqAMunPxiZjq.jpg`,
    backdrop:  `${B}/3Rfvhy1Nl6sSGJwyjb0QiZzZYlB.jpg`,
    overview: 'Survivors of a plane crash in the Andes face an extreme fight for survival.',
  },
]

export const HERO_BACKDROPS = [
  { movie: 'Oppenheimer',    url: `${B}/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg` },
  { movie: 'Dune: Part Two', url: `${B}/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg` },
  { movie: 'Inception',      url: `${B}/s2bT29y0ngXxxu2IA8AOzzXTRhd.jpg` },
]
