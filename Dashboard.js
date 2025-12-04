import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/authcontext';
import { getUserProgress } from '../services/assignmentService';
import './Dashboard.css';

function Dashboard({ currentLevel, onStartLearning, onLevelChange, getNextLevel, getPreviousLevel, getLevelDisplayName }) {
  const { user } = useAuth();
  const [userProgress, setUserProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationDirection, setAnimationDirection] = useState('');
  const [hoverInfo, setHoverInfo] = useState({ visible: false, text: '', side: '' });
  const [hoverTimeout, setHoverTimeout] = useState(null);

  useEffect(() => {
    loadUserProgress();
  }, [user, currentLevel]);

  const loadUserProgress = async () => {
    if (!user) return;
    
    try {
      const progress = await getUserProgress(user.id, currentLevel);
      setUserProgress(progress);
    } catch (error) {
      console.error('Error loading user progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePreviousLevel = () => {
    const prevLevel = getPreviousLevel(currentLevel);
    if (prevLevel && !isAnimating) {
      setAnimationDirection('left');
      setIsAnimating(true);
      // Trigger level change after animation starts
      setTimeout(() => {
        onLevelChange(prevLevel);
        setTimeout(() => {
          setIsAnimating(false);
          setAnimationDirection('');
        }, 50);
      }, 300);
    }
  };

  const handleNextLevel = () => {
    const nextLevel = getNextLevel(currentLevel);
    if (nextLevel && !isAnimating) {
      setAnimationDirection('right');
      setIsAnimating(true);
      setTimeout(() => {
        onLevelChange(nextLevel);
        setTimeout(() => {
          setIsAnimating(false);
          setAnimationDirection('');
        }, 50);
      }, 300);
    }
  };

  const handleMouseEnter = (side, level) => {
    if (!level) return;
    
    clearTimeout(hoverTimeout);
    const timeout = setTimeout(() => {
      const levelName = getLevelDisplayName(level);
      setHoverInfo({ visible: true, text: levelName, side });
    }, 1000);
    setHoverTimeout(timeout);
  };

  const handleMouseLeave = () => {
    clearTimeout(hoverTimeout);
    setHoverInfo({ ...hoverInfo, visible: false });
  };

  // Calculate progress statistics
  const completedAssignments = userProgress.filter(p => p.completed).length;
  const correctAnswers = userProgress.filter(p => p.completed_correctly).length;
  const progressPercentage = completedAssignments > 0 ? Math.round((correctAnswers / completedAssignments) * 100) : 0;

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">Loading your progress...</div>
      </div>
    );
  }

  const prevLevel = getPreviousLevel(currentLevel);
  const nextLevel = getNextLevel(currentLevel);

  return (
    <div className="dashboard">
      <div className="user-welcome">
        <h2>Welcome back, {user?.user_metadata?.username || 'Student'}!</h2>
        <p>Let's continue your Russian language journey</p>
      </div>
      
      <div className="level-navigation">
        <button 
          className={`nav-button prev-button ${!prevLevel ? 'disabled' : ''}`}
          onClick={handlePreviousLevel}
          disabled={!prevLevel || isAnimating}
          onMouseEnter={() => handleMouseEnter('left', prevLevel)}
          onMouseLeave={handleMouseLeave}
          title={prevLevel ? `Previous: ${getLevelDisplayName(prevLevel)}` : 'First level'}
        >
          &lt;
        </button>
        
        <div className={`progress-section ${animationDirection ? `swipe-${animationDirection}` : ''}`}>
          <div className="level-info">
            <h3>Current Level: {getLevelDisplayName(currentLevel) || currentLevel}</h3>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            <span>{progressPercentage}% Success Rate</span>
          </div>
          
          <div className="quick-stats">
            <div className="stat">
              <h4>Assignments Completed</h4>
              <p>{completedAssignments}</p>
            </div>
            <div className="stat">
              <h4>Correct Answers</h4>
              <p>{correctAnswers}</p>
            </div>
            <div className="stat">
              <h4>Success Rate</h4>
              <p>{progressPercentage}%</p>
            </div>
          </div>
        </div>
        
        <button 
          className={`nav-button next-button ${!nextLevel ? 'disabled' : ''}`}
          onClick={handleNextLevel}
          disabled={!nextLevel || isAnimating}
          onMouseEnter={() => handleMouseEnter('right', nextLevel)}
          onMouseLeave={handleMouseLeave}
          title={nextLevel ? `Next: ${getLevelDisplayName(nextLevel)}` : 'Last level'}
        >
          &gt;
        </button>
      </div>
      
      {/* Hover tooltips */}
      {hoverInfo.visible && hoverInfo.text && (
        <div className={`hover-tooltip ${hoverInfo.side}`}>
          {hoverInfo.text}
        </div>
      )}
      
      <button className="resume-button" onClick={onStartLearning}>
        {completedAssignments > 0 ? 'Resume Learning' : 'Start Learning'}
      </button>
    </div>
  );
}

export default Dashboard;