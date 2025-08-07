import axios from 'axios'

// API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout for image uploads
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`)
    return config
  },
  (error) => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('Response error:', error)
    
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.detail || error.response.data?.message || 'Server error'
      throw new Error(message)
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('No response from server. Please check your connection.')
    } else {
      // Something else happened
      throw new Error(error.message || 'An unexpected error occurred')
    }
  }
)

const api = {
  // Health check
  async healthCheck() {
    try {
      const response = await apiClient.get('/')
      return response.data
    } catch (error) {
      throw new Error('Unable to connect to the API server')
    }
  },

  // Predict food from uploaded image
  async predictFood(file) {
    if (!file) {
      throw new Error('No file provided')
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      throw new Error('Please upload a valid image file')
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      throw new Error('Image file is too large. Please upload an image smaller than 10MB.')
    }

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await apiClient.post('/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
          console.log(`Upload progress: ${percentCompleted}%`)
        },
      })

      return response.data
    } catch (error) {
      if (error.message.includes('timeout')) {
        throw new Error('Upload timed out. Please try again with a smaller image.')
      }
      throw error
    }
  },

  // Predict multiple foods (batch processing)
  async predictBatch(files) {
    if (!files || files.length === 0) {
      throw new Error('No files provided')
    }

    if (files.length > 10) {
      throw new Error('Maximum 10 images allowed per batch')
    }

    const formData = new FormData()
    files.forEach((file, index) => {
      formData.append('files', file)
    })

    try {
      const response = await apiClient.post('/predict/batch', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      return response.data
    } catch (error) {
      throw error
    }
  },

  // Get list of all available foods
  async getAvailableFoods() {
    try {
      const response = await apiClient.get('/foods')
      return response.data
    } catch (error) {
      throw new Error('Failed to fetch available foods')
    }
  },

  // Get nutrition information for a specific food
  async getFoodNutrition(foodName) {
    if (!foodName) {
      throw new Error('Food name is required')
    }

    try {
      const response = await apiClient.get(`/foods/${encodeURIComponent(foodName)}`)
      return response.data
    } catch (error) {
      if (error.message.includes('404')) {
        throw new Error(`Nutrition information not found for "${foodName}"`)
      }
      throw error
    }
  },

  // Search for foods by name
  async searchFoods(query) {
    if (!query || query.trim().length === 0) {
      throw new Error('Search query is required')
    }

    if (query.trim().length < 2) {
      throw new Error('Search query must be at least 2 characters long')
    }

    try {
      const response = await apiClient.get(`/foods/search/${encodeURIComponent(query.trim())}`)
      return response.data
    } catch (error) {
      throw new Error('Failed to search foods')
    }
  },

  // Get model information
  async getModelInfo() {
    try {
      const response = await apiClient.get('/model/info')
      return response.data
    } catch (error) {
      throw new Error('Failed to fetch model information')
    }
  },

  // Utility function to format nutrition data
  formatNutritionData(nutritionInfo) {
    if (!nutritionInfo) return null

    return {
      calories: nutritionInfo.calories_per_serving || 0,
      protein: nutritionInfo.nutrition_info?.protein || 0,
      carbs: nutritionInfo.nutrition_info?.carbs || 0,
      fat: nutritionInfo.nutrition_info?.fat || 0,
      fiber: nutritionInfo.nutrition_info?.fiber || 0,
      sugar: nutritionInfo.nutrition_info?.sugar || 0,
      servingSize: nutritionInfo.serving_size_g || 100,
      caloriesPer100g: nutritionInfo.calories_per_100g || 0,
      description: nutritionInfo.nutrition_info?.description || '',
    }
  },

  // Utility function to calculate calories for custom serving size
  calculateCaloriesForServing(nutritionInfo, servingGrams) {
    if (!nutritionInfo || !servingGrams) return 0
    
    const caloriesPer100g = nutritionInfo.calories_per_100g || 0
    return Math.round((caloriesPer100g * servingGrams) / 100)
  },

  // Utility function to validate image file
  validateImageFile(file) {
    const errors = []

    if (!file) {
      errors.push('No file selected')
      return errors
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      errors.push('Please upload a JPEG, PNG, or WebP image')
    }

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      errors.push('Image must be smaller than 10MB')
    }

    // Check minimum dimensions (optional)
    return new Promise((resolve) => {
      if (errors.length > 0) {
        resolve(errors)
        return
      }

      const img = new Image()
      img.onload = () => {
        if (img.width < 100 || img.height < 100) {
          errors.push('Image should be at least 100x100 pixels')
        }
        resolve(errors)
      }
      img.onerror = () => {
        errors.push('Invalid image file')
        resolve(errors)
      }
      img.src = URL.createObjectURL(file)
    })
  }
}

export default api