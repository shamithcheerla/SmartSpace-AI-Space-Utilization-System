import { Type } from "@google/genai";

export interface Zone {
  id: string;
  name: string;
  type: 'lecture' | 'lab' | 'cafeteria' | 'gym' | 'library' | 'corridor' | 'office';
  occupancy: number;
  capacity: number;
  lastUpdated: string;
}

export interface Building {
  id: string;
  name: string;
  zones: Zone[];
  location: { x: number; y: number; width: number; height: number };
}

export interface AppSettings {
  lowThreshold: number;
  highThreshold: number;
  intensityMultiplier: number;
}

export const INITIAL_BUILDINGS: Building[] = [
  {
    id: 'b1',
    name: 'Main Academic Block',
    location: { x: 10, y: 10, width: 40, height: 30 },
    zones: [
      { id: 'z1', name: 'Lecture Hall A', type: 'lecture', occupancy: 45, capacity: 50, lastUpdated: new Date().toISOString() },
      { id: 'z2', name: 'Computer Lab 1', type: 'lab', occupancy: 12, capacity: 30, lastUpdated: new Date().toISOString() },
      { id: 'z3', name: 'Faculty Office', type: 'office', occupancy: 5, capacity: 10, lastUpdated: new Date().toISOString() },
    ]
  },
  {
    id: 'b2',
    name: 'Science Wing',
    location: { x: 55, y: 10, width: 35, height: 25 },
    zones: [
      { id: 'z4', name: 'Chemistry Lab', type: 'lab', occupancy: 28, capacity: 25, lastUpdated: new Date().toISOString() },
      { id: 'z5', name: 'Physics Hall', type: 'lecture', occupancy: 80, capacity: 100, lastUpdated: new Date().toISOString() },
    ]
  },
  {
    id: 'b3',
    name: 'Student Center',
    location: { x: 10, y: 45, width: 30, height: 45 },
    zones: [
      { id: 'z6', name: 'Main Cafeteria', type: 'cafeteria', occupancy: 120, capacity: 150, lastUpdated: new Date().toISOString() },
      { id: 'z7', name: 'Campus Gym', type: 'gym', occupancy: 15, capacity: 40, lastUpdated: new Date().toISOString() },
    ]
  },
  {
    id: 'b4',
    name: 'Central Library',
    location: { x: 45, y: 40, width: 45, height: 50 },
    zones: [
      { id: 'z8', name: 'Reading Room', type: 'library', occupancy: 200, capacity: 250, lastUpdated: new Date().toISOString() },
      { id: 'z9', name: 'Quiet Zone', type: 'library', occupancy: 45, capacity: 50, lastUpdated: new Date().toISOString() },
    ]
  }
];
