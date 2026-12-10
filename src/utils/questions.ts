import type { Question, QuestionCategory, QuestionDifficulty } from '../types/game';

const reviewed = '2026-12-10';

const planets = 'https://science.nasa.gov/solar-system/planets/';
const planetSizes = 'https://science.nasa.gov/solar-system/planets/planet-sizes-and-locations-in-our-solar-system/';
const prefixes = 'https://www.nist.gov/pml/owm/metric-si-prefixes';
const elements = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/CSV';
const unMembers = 'https://www.un.org/en/about-us/member-states';
const olympics = 'https://www.olympedia.org/editions';

function createQuestion(
  id: string,
  text: string,
  category: QuestionCategory,
  difficulty: QuestionDifficulty,
  sources: string[],
  answers: string[]
): Question {
  return {
    id,
    text,
    category,
    difficulty,
    sources,
    lastReviewed: reviewed,
    reviewAfter: null,
    answers: answers.map((answer, correctPosition) => ({
      id: `${id}-${correctPosition + 1}`,
      text: answer,
      correctPosition,
    })),
  };
}

export const questionBank: Question[] = [
  {
    id: '1',
    text: 'Sort these planets by distance from the Sun (closest to farthest)',
    category: 'science', difficulty: 'easy', sources: [planets], lastReviewed: reviewed, reviewAfter: null,
    answers: [
      { id: 'a1', text: 'Mercury', correctPosition: 0 },
      { id: 'a2', text: 'Venus', correctPosition: 1 },
      { id: 'a3', text: 'Earth', correctPosition: 2 },
      { id: 'a4', text: 'Mars', correctPosition: 3 },
      { id: 'a5', text: 'Jupiter', correctPosition: 4 },
      { id: 'a6', text: 'Saturn', correctPosition: 5 },
    ]
  },
  {
    id: '2',
    text: 'Sort these movies by release year (oldest to newest)',
    category: 'entertainment', difficulty: 'medium',
    sources: [
      'https://www.the-numbers.com/movie/Godfather-The-(1972)',
      'https://www.the-numbers.com/movie/Star-Wars-Ep-IV-A-New-Hope-(1977)',
      'https://www.the-numbers.com/movie/ET-The-Extra-Terrestrial-(1982)',
      'https://www.the-numbers.com/movie/Jurassic-Park-(1993)',
      'https://www.the-numbers.com/movie/Matrix-The',
      'https://www.the-numbers.com/movie/Avatar-(2009)',
    ],
    lastReviewed: reviewed, reviewAfter: null,
    answers: [
      { id: 'b1', text: 'The Godfather', correctPosition: 0 },
      { id: 'b2', text: 'Star Wars: A New Hope', correctPosition: 1 },
      { id: 'b3', text: 'E.T.', correctPosition: 2 },
      { id: 'b4', text: 'Jurassic Park', correctPosition: 3 },
      { id: 'b5', text: 'The Matrix', correctPosition: 4 },
      { id: 'b6', text: 'Avatar', correctPosition: 5 },
    ]
  },
  {
    id: '3',
    text: 'Sort these countries by population as of 2026 (smallest to largest)',
    category: 'geography', difficulty: 'medium',
    sources: ['https://en.wikipedia.org/wiki/List_of_countries_and_dependencies_by_population'],
    lastReviewed: reviewed, reviewAfter: '2027-12-10',
    answers: [
      { id: 'c1', text: 'Iceland', correctPosition: 0 },
      { id: 'c2', text: 'Norway', correctPosition: 1 },
      { id: 'c3', text: 'Australia', correctPosition: 2 },
      { id: 'c4', text: 'Canada', correctPosition: 3 },
      { id: 'c5', text: 'Japan', correctPosition: 4 },
      { id: 'c6', text: 'United States', correctPosition: 5 },
    ]
  },
  {
    id: '4',
    text: 'Sort these units of length from shortest to longest',
    category: 'science', difficulty: 'easy', sources: [prefixes], lastReviewed: reviewed, reviewAfter: null,
    answers: [
      { id: 'd1', text: 'Millimeter', correctPosition: 0 },
      { id: 'd2', text: 'Centimeter', correctPosition: 1 },
      { id: 'd3', text: 'Meter', correctPosition: 2 },
      { id: 'd4', text: 'Kilometer', correctPosition: 3 },
      { id: 'd5', text: 'Megameter', correctPosition: 4 },
      { id: 'd6', text: 'Gigameter', correctPosition: 5 },
    ]
  },
  {
    id: '5',
    text: 'Sort these countries by total area (smallest to largest)',
    category: 'geography', difficulty: 'medium',
    sources: ['https://en.wikipedia.org/wiki/List_of_countries_and_dependencies_by_area'],
    lastReviewed: reviewed, reviewAfter: '2027-12-10',
    answers: [
      { id: 'e1', text: 'Japan', correctPosition: 0 },
      { id: 'e2', text: 'France', correctPosition: 1 },
      { id: 'e3', text: 'India', correctPosition: 2 },
      { id: 'e4', text: 'Australia', correctPosition: 3 },
      { id: 'e5', text: 'Brazil', correctPosition: 4 },
      { id: 'e6', text: 'Canada', correctPosition: 5 },
    ]
  },
  {
    id: '6',
    text: 'Sort these colors by wavelength (shortest to longest)',
    category: 'science', difficulty: 'easy',
    sources: ['https://science.nasa.gov/ems/09_visiblelight/'],
    lastReviewed: reviewed, reviewAfter: null,
    answers: [
      { id: 'f1', text: 'Violet', correctPosition: 0 },
      { id: 'f2', text: 'Blue', correctPosition: 1 },
      { id: 'f3', text: 'Green', correctPosition: 2 },
      { id: 'f4', text: 'Yellow', correctPosition: 3 },
      { id: 'f5', text: 'Orange', correctPosition: 4 },
      { id: 'f6', text: 'Red', correctPosition: 5 },
    ]
  },
  createQuestion('7', 'Sort these planets by equatorial diameter (smallest to largest)', 'science', 'medium',
    [planetSizes], ['Mercury', 'Mars', 'Venus', 'Earth', 'Uranus', 'Jupiter']),
  createQuestion('8', 'Order these Moon phases starting with the new Moon', 'science', 'medium',
    ['https://science.nasa.gov/moon/moon-phases/'],
    ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous']),
  createQuestion('9', 'Sort these forms of radiation by wavelength (shortest to longest)', 'science', 'hard',
    ['https://science.nasa.gov/ems/01_intro/'],
    ['Gamma rays', 'X-rays', 'Ultraviolet', 'Visible light', 'Infrared', 'Radio waves']),
  createQuestion('10', 'Sort these elements by atomic number (lowest to highest)', 'science', 'medium',
    [elements], ['Hydrogen', 'Carbon', 'Oxygen', 'Neon', 'Sodium', 'Calcium']),
  createQuestion('11', 'Sort these elements by atomic weight (lightest to heaviest)', 'science', 'hard',
    [elements], ['Helium', 'Carbon', 'Oxygen', 'Neon', 'Magnesium', 'Silicon']),
  createQuestion('12', 'Sort these elements by discovery year (earliest to latest)', 'science', 'hard',
    [elements], ['Phosphorus', 'Nitrogen', 'Oxygen', 'Lithium', 'Helium', 'Neon']),
  createQuestion('13', 'Order these Summer Olympic host cities from 1952 to 1972', 'sports', 'hard',
    [olympics], ['Helsinki', 'Melbourne', 'Rome', 'Tokyo', 'Mexico City', 'Munich']),
  createQuestion('14', 'Order these Summer Olympic host cities from 1980 to 2008', 'sports', 'medium',
    [olympics], ['Moscow', 'Seoul', 'Barcelona', 'Atlanta', 'Sydney', 'Beijing']),
  createQuestion('15', 'Order these countries by the year they joined the UN (earliest to latest)', 'history', 'hard',
    [unMembers], ['Greece', 'Iceland', 'Pakistan', 'Japan', 'Ghana', 'Nigeria']),
  createQuestion('16', 'Order these countries by the year they joined the UN (earliest to latest)', 'history', 'hard',
    [unMembers], ['Kenya', 'Botswana', 'Fiji', 'Mozambique', 'Zimbabwe', 'Tuvalu']),
  createQuestion('17', 'Order these Nobel literature laureates by award year (2020 to 2025)', 'entertainment', 'hard',
    ['https://www.nobelprize.org/prizes/lists/all-nobel-prizes-in-literature/'],
    ['Louise Glück', 'Abdulrazak Gurnah', 'Annie Ernaux', 'Jon Fosse', 'Han Kang', 'László Krasznahorkai']),
  createQuestion('18', 'Order these Nobel physics laureates by award year (2020 to 2025)', 'science', 'hard',
    ['https://www.nobelprize.org/prizes/lists/all-nobel-prizes-in-physics/'],
    ['Roger Penrose', 'Giorgio Parisi', 'Alain Aspect', 'Anne L’Huillier', 'Geoffrey Hinton', 'John Clarke']),
];

// Keep the current fixed six-round game unchanged until configurable matches are connected.
export const mockQuestions = questionBank.slice(0, 6);
