import React, { useState } from 'react'

// Your 28 food classes (in the same order as training)
const CLASS_NAMES = [
  'apple_pie', 'bread_pudding', 'bruschetta', 'cheese_plate', 'cheesecake', 
  'chocolate_cake', 'club_sandwich', 'cup_cakes', 'donuts', 'dumplings', 
  'french_fries', 'fried_rice', 'garlic_bread', 'hamburger', 'hot_and_sour_soup', 
  'hot_dog', 'ice_cream', 'lasagna', 'macaroni_and_cheese', 'macarons', 
  'nachos', 'omelette', 'pancakes', 'pizza', 'samosa', 'spring_rolls', 
  'tacos', 'waffles'
]

// Calorie database
const CALORIE_DB = {
  'apple_pie': { calories_per_serving: 300, serving_size_g: 100, calories_per_100g: 300 },
  'bread_pudding': { calories_per_serving: 250, serving_size_g: 100, calories_per_100g: 250 },
  'bruschetta': { calories_per_serving: 150, serving_size_g: 100, calories_per_100g: 150 },
  'cheese_plate': { calories_per_serving: 350, serving_size_g: 100, calories_per_100g: 350 },
  'cheesecake': { calories_per_serving: 400, serving_size_g: 100, calories_per_100g: 400 },
  'chocolate_cake': { calories_per_serving: 450, serving_size_g: 100, calories_per_100g: 450 },
  'club_sandwich': { calories_per_serving: 500, serving_size_g: 200, calories_per_100g: 250 },
  'cup_cakes': { calories_per_serving: 200, serving_size_g: 50, calories_per_100g: 400 },
  'donuts': { calories_per_serving: 250, serving_size_g: 60, calories_per_100g: 417 },
  'dumplings': { calories_per_serving: 200, serving_size_g: 100, calories_per_100g: 200 },
  'french_fries': { calories_per_serving: 300, serving_size_g: 100, calories_per_100g: 300 },
  'fried_rice': { calories_per_serving: 250, serving_size_g: 100, calories_per_100g: 250 },
  'garlic_bread': { calories_per_serving: 200, serving_size_g: 50, calories_per_100g: 400 },
  'hamburger': { calories_per_serving: 600, serving_size_g: 200, calories_per_100g: 300 },
  'hot_and_sour_soup': { calories_per_serving: 150, serving_size_g: 250, calories_per_100g: 60 },
  'hot_dog': { calories_per_serving: 300, serving_size_g: 100, calories_per_100g: 300 },
  'ice_cream': { calories_per_serving: 200, serving_size_g: 100, calories_per_100g: 200 },
  'lasagna': { calories_per_serving: 350, serving_size_g: 150, calories_per_100g: 233 },
  'macaroni_and_cheese': { calories_per_serving: 300, serving_size_g: 150, calories_per_100g: 200 },
  'macarons': { calories_per_serving: 100, serving_size_g: 20, calories_per_100g: 500 },
  'nachos': { calories_per_serving: 400, serving_size_g: 150, calories_per_100g: 267 },
  'omelette': { calories_per_serving: 250, serving_size_g: 150, calories_per_100g: 167 },
  'pancakes': { calories_per_serving: 200, serving_size_g: 100, calories_per_100g: 200 },
  'pizza': { calories_per_serving: 300, serving_size_g: 100, calories_per_100g: 300 },
  'samosa': { calories_per_serving: 250, serving_size_g: 80, calories_per_100g: 313 },
  'spring_rolls': { calories_per_serving: 150, serving_size_g: 50, calories_per_100g: 300 },
  'tacos': { calories_per_serving: 200, serving_size_g: 100, calories_per_100g: 200 },
  'waffles': { calories_per_serving: 250, serving_size_g: 100, calories_per_100g: 250 }
}

const SimpleFoodClassifier = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [prediction, setPrediction] = useState(null)
  const [error, setError] = useState(null)
  const [imageUrl, setImageUrl] = useState(null)
  const [backendStatus, setBackendStatus] = useState('unknown')

  // Check backend status
  const checkBackendStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/health')
      const data = await response.json()
      setBackendStatus(data.model_loaded ? 'connected' : 'model_not_loaded')
    } catch (err) {
      setBackendStatus('disconnected')
    }
  }

  // Make prediction using backend API
  const predictFood = async (imageFile) => {
    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', imageFile)

      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.error) {
        throw new Error(result.error)
      }

      setPrediction(result)
    } catch (err) {
      console.error('Prediction error:', err)
      setError(`Failed to make prediction: ${err.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file.')
        return
      }
      
      // Create preview URL
      const url = URL.createObjectURL(file)
      setImageUrl(url)
      
      // Make prediction
      predictFood(file)
    }
  }

  // Check backend status on component mount
  React.useEffect(() => {
    checkBackendStatus()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="container mx-auto px-6 py-12 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="logo-container">
            <div className="logo-icon" style={{ width: '200px', height: '200px' }}>
              <span style={{ fontSize: '80px' }}>🍽️</span>
            </div>
          </div>
          <h1 className="text-6xl font-bold text-white mb-6">
            Food Calorie Classifier
          </h1>
          <p className="text-xl text-gray-200 max-w-3xl mx-auto leading-relaxed">
            Upload a food image to get instant calorie information powered by AI
          </p>
        </div>
        
        {/* Backend Status */}
        <div className="card">
          <div className="flex items-center justify-center space-x-4">
            <span className="text-lg">Backend Status:</span>
            {backendStatus === 'connected' && (
              <span className="status-indicator connected">
                <span className="status-dot"></span>
                Connected
              </span>
            )}
            {backendStatus === 'model_not_loaded' && (
              <span className="status-indicator warning">
                <span className="status-dot"></span>
                Connected (Model not loaded)
              </span>
            )}
            {backendStatus === 'disconnected' && (
              <span className="status-indicator error">
                <span className="status-dot"></span>
                Disconnected
              </span>
            )}
            {backendStatus === 'unknown' && (
              <span className="status-indicator loading">
                <div className="spinner"></div>
                Checking...
              </span>
            )}
          </div>
        </div>
        
        {/* File Upload */}
        <div className="card">
          <div className="upload-section">
            <label className="upload-dropzone">
              <div className="upload-icon">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <p className="upload-title">Upload Food Image</p>
                <p className="upload-description">Click to browse or drag and drop your image here</p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={backendStatus !== 'connected' || isLoading}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>
        
        {/* Loading */}
        {isLoading && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-10 mb-8 text-center">
            <div className="flex items-center justify-center space-x-4">
              <div className="border-2 border-white border-t-transparent rounded-full w-6 h-6 animate-spin"></div>
              <span className="text-xl font-medium text-white">Analyzing your food image...</span>
            </div>
          </div>
        )}
        
        {/* Error */}
        {error && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-6 mb-8 border-l-4 border-red-400 bg-red-50/20">
            <div className="flex items-center">
              <svg className="w-6 h-6 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-red-200 font-medium text-lg">{error}</span>
            </div>
          </div>
        )}
        
        {/* Image Preview */}
        {imageUrl && (
          <div className="card">
            <div className="image-preview">
              <h3 className="prediction-title">📸 Uploaded Image</h3>
              <img 
                src={imageUrl} 
                alt="Uploaded food" 
              />
            </div>
          </div>
        )}
        
        {/* Prediction Results */}
        {prediction && (
          <div className="prediction-results">
            <div className="prediction-header">
              <h2 className="prediction-title">🍽️ Prediction Results</h2>
            </div>
            
            <div className="prediction-grid">
              {/* Food Info */}
              <div className="prediction-food-info">
                <h3>Identified Food</h3>
                <div className="prediction-food-name">{prediction.display_name}</div>
                <div className="prediction-confidence">
                  <div>Confidence</div>
                  <div className="prediction-confidence-value">{(prediction.confidence * 100).toFixed(1)}%</div>
                  <div className="prediction-progress">
                    <div 
                      className="prediction-progress-fill"
                      style={{ width: `${prediction.confidence * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              
              {/* Nutrition Info */}
              <div className="prediction-nutrition">
                <h3 className="prediction-nutrition-title">
                  <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/>
                  </svg>
                  Nutrition Information
                </h3>
                <div className="nutrition-item">
                  <span className="nutrition-label">Calories per serving:</span>
                  <span className="nutrition-value">{prediction.calories_per_serving} kcal</span>
                </div>
                <div className="nutrition-item">
                  <span className="nutrition-label">Serving size:</span>
                  <span className="nutrition-value">{prediction.serving_size_g}g</span>
                </div>
                <div className="nutrition-item">
                  <span className="nutrition-label">Calories per 100g:</span>
                  <span className="nutrition-value">{prediction.calories_per_100g} kcal</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Available Foods */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-10">
          <h3 className="text-3xl font-semibold text-white mb-8 text-center">
            🍕 Available Food Classes ({CLASS_NAMES.length})
          </h3>
          <div className="food-grid">
            {CLASS_NAMES.map((food, index) => (
              <div key={index} className="food-class-item">
                <span className="food-class-name">
                  {food.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SimpleFoodClassifier
