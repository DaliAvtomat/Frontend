import React, { useState } from 'react';
import '../styles/chat/MovieRating.css';

function MovieRating({ movie, onFinishRating }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleRating = (stars) => {
    setRating(stars);
  };

  const handleSubmitRating = () => {
  console.log('📤 Отправляем оценку:', { 
    movie, 
    rating, 
    comment,
    commentLength: comment.length 
  });
  
  if (rating > 0) {
    onFinishRating(movie, rating, comment); // ← УБЕДИТЕСЬ что передаем comment
  } else {
    alert('Выберите оценку!');
  }
};

  return (
    <div className="movie-rating">
      <div className="rating-header">
        <h2>⭐ Оцените фильм: {movie}</h2>
        <p>Поделитесь вашим мнением о просмотренном фильме</p>
      </div>

      <div className="rating-container">
        {/* Рейтинг звездами */}
        <div className="stars-rating">
          <h3>Ваша оценка:</h3>
          <div className="stars-container">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                className={`star-btn ${star <= (hoverRating || rating) ? 'active' : ''}`}
                onClick={() => handleRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              >
                ⭐
              </button>
            ))}
          </div>
          <div className="rating-text">
            {rating === 0 ? 'Выберите оценку' : `Вы поставили: ${rating} из 5`}
          </div>
        </div>

        {/* Комментарий */}
        <div className="comment-section">
          <h3>Ваш комментарий (необязательно):</h3>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Поделитесь вашими впечатлениями о фильме..."
            rows="4"
          />
        </div>

        {/* Кнопка отправки */}
        <div className="submit-rating">
          <button 
            className="submit-rating-btn" 
            onClick={handleSubmitRating}
            disabled={rating === 0}
          >
            📝 Отправить оценку
          </button>
        </div>

        {/* Предварительный просмотр оценки */}
        {rating > 0 && (
          <div className="rating-preview">
            <h4>Ваша оценка:</h4>
            <div className="preview-stars">
              {'⭐'.repeat(rating)}
              {'☆'.repeat(5 - rating)}
            </div>
            {comment && (
              <div className="preview-comment">
                <strong>Комментарий:</strong>
                <p>{comment}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Статистика оценок (заглушка) */}
      
        </div>
     
  );
}

export default MovieRating;