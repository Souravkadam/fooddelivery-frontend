import { beforeEach, describe, expect, it, vi } from 'vitest'
import axios from 'axios'
import { login, registerUser } from './authService'
import { API_BASE_URL } from '../../util/contants'

vi.mock('axios')

describe('authService', () => {
  beforeEach(() => {
    vi.mocked(axios.post).mockReset()
  })

  describe('registerUser', () => {
    it('posts the payload to the register endpoint and returns the full response', async () => {
      const response = { status: 201, data: { id: 'u1' } }
      axios.post.mockResolvedValue(response)
      const payload = { name: 'Sourav', email: 'a@b.com', password: 'secret' }

      const result = await registerUser(payload)

      expect(axios.post).toHaveBeenCalledWith(`${API_BASE_URL}/register`, payload)
      expect(result).toBe(response)
    })

    it('propagates registration errors', async () => {
      const error = new Error('email already used')
      axios.post.mockRejectedValue(error)

      await expect(registerUser({ email: 'a@b.com' })).rejects.toThrow('email already used')
    })
  })

  describe('login', () => {
    it('posts credentials to the login endpoint and returns the full response', async () => {
      const response = { status: 200, data: { token: 'jwt-token' } }
      axios.post.mockResolvedValue(response)
      const credentials = { email: 'a@b.com', password: 'secret' }

      const result = await login(credentials)

      expect(axios.post).toHaveBeenCalledWith(`${API_BASE_URL}/login`, credentials)
      expect(result.data.token).toBe('jwt-token')
    })

    it('propagates login errors', async () => {
      axios.post.mockRejectedValue({ response: { status: 401 } })

      await expect(login({ email: 'a@b.com', password: 'wrong' })).rejects.toEqual({
        response: { status: 401 },
      })
    })
  })
})
