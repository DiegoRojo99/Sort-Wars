import type { Question } from '../types/game';

/**
 * Mock questions data for the game
 * Each question has 6 answers to be sorted
 */
export const mockQuestions: Question[] = [
  {
    id: '1',
    text: 'Sort these planets by distance from the Sun (closest to farthest)',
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
    answers: [
      { id: 'b1', text: 'The Godfather (1972)', correctPosition: 0 },
      { id: 'b2', text: 'Star Wars (1977)', correctPosition: 1 },
      { id: 'b3', text: 'E.T. (1982)', correctPosition: 2 },
      { id: 'b4', text: 'Jurassic Park (1993)', correctPosition: 3 },
      { id: 'b5', text: 'The Matrix (1999)', correctPosition: 4 },
      { id: 'b6', text: 'Avatar (2009)', correctPosition: 5 },
    ]
  },
  {
    id: '3',
    text: 'Sort these countries by population (smallest to largest)',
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
    text: 'Sort these countries by area (smallest to largest)',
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
    answers: [
      { id: 'f1', text: 'Violet', correctPosition: 0 },
      { id: 'f2', text: 'Blue', correctPosition: 1 },
      { id: 'f3', text: 'Green', correctPosition: 2 },
      { id: 'f4', text: 'Yellow', correctPosition: 3 },
      { id: 'f5', text: 'Orange', correctPosition: 4 },
      { id: 'f6', text: 'Red', correctPosition: 5 },
    ]
  },
];
