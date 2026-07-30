import { beforeEach, describe, expect, it, vi } from 'vitest'
import axios from 'axios'
import { fetchFoodDetails, fetchFoodList } from './foodService'
import { API_BASE_URL } from '../../util/contants'

vi.mock('axios')

const FOOD_URL = `${API_BASE_URL}/foods`

describe('foodService', () => {
  beforeEach(() => {
    vi.mocked(axios.get).mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  describe('fetchFoodList', () => {
    it('returns the response data from the foods endpoint', async () => {
      const foods = [{ id: '1', name: 'Pizza' }]
      axios.get.mockResolvedValue({ data: foods })

      await expect(fetchFoodList()).resolves.toEqual(foods)
      expect(axios.get).toHaveBeenCalledWith(FOOD_URL)
    })

    it('logs and rethrows when the request fails', async () => {
      const error = new Error('network down')
      axios.get.mockRejectedValue(error)

      await expect(fetchFoodList()).rejects.toThrow('network down')
      expect(console.error).toHaveBeenCalled()
    })
  })

  describe('fetchFoodDetails', () => {
    it('requests a single food by id', async () => {
      const food = { id: '42', name: 'Biryani' }
      axios.get.mockResolvedValue({ data: food })

      await expect(fetchFoodDetails('42')).resolves.toEqual(food)
      expect(axios.get).toHaveBeenCalledWith(`${FOOD_URL}/42`)
    })

    it('logs and rethrows when the food is not found', async () => {
      const error = new Error('not found')
      axios.get.mockRejectedValue(error)

      await expect(fetchFoodDetails('missing')).rejects.toThrow('not found')
      expect(console.error).toHaveBeenCalled()
    })
  })
})
