// src/services/levelService.js
import { supabase } from '../config/supabase';

// Get all levels
export async function getAllLevels() {
  try {
    // Since we don't have a levels table yet, we'll hardcode for now
    const levels = [
      { id: 'A1-1', name: 'Beginner A1-1', description: 'Basic nouns and gender', unlocked: true },
      { id: 'A1-2', name: 'Beginner A1-2', description: 'Simple verbs', unlocked: false },
      { id: 'A1-3', name: 'Beginner A1-3', description: 'Basic sentences', unlocked: false },
      { id: 'A2-1', name: 'Elementary A2-1', description: 'Past tense', unlocked: false },
      { id: 'A2-2', name: 'Elementary A2-2', description: 'Future tense', unlocked: false }
    ];
    return levels;
  } catch (error) {
    console.error('Error fetching levels:', error);
    return [];
  }
}

// Update user's current level
export async function updateUserLevel(userId, newLevel) {
  try {
    const { data, error } = await supabase
      .from('users')
      .update({ current_level: newLevel })
      .eq('id', userId)
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating user level:', error);
    return null;
  }
}

// Check if user can progress to next level
export async function canProgressToNextLevel(userId, currentLevel) {
  try {
    // For now, simple progression - complete 3 assignments correctly
    const { data: progress } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId)
      .eq('completed_correctly', true);

    return progress && progress.length >= 3; // Progress after 3 correct answers
  } catch (error) {
    console.error('Error checking progression:', error);
    return false;
  }
}