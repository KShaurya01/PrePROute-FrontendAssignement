import { useState } from 'react'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../api'
import { useAuthStore } from '../store/authStore'
import { LOGIN_ILLUSTRATION_URL, LOGO_URL } from '../assets/images'

const loginSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  password: z.string().min(1, 'Password is required'),
})

type LoginForm = z.infer<typeof loginSchema>

const inputClass =
  'h-12 w-full rounded-lg border-[0.5px] border-[#9ca3af] bg-white px-4 text-base font-medium leading-[1.5] text-[#374151] placeholder:text-[#d1d5db] placeholder:font-medium outline-none focus:border-[#5988ef] focus:ring-1 focus:ring-[#5988ef]'

export function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [apiError, setApiError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginForm) => {
    setApiError('')
    try {
      const res = await authApi.login(data.userId.trim(), data.password)
      if (res.data.status !== 'success' || !res.data.data?.token) {
        setApiError(res.data.message || 'Login failed. Please try again.')
        return
      }
      setAuth(res.data.data.token, res.data.data.user)
      navigate('/')
    } catch (err: unknown) {
      const message =
        axios.isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : axios.isAxiosError(err) && !err.response
            ? 'Network error — could not reach the server. Please try again.'
            : 'Invalid credentials. Please try again.'
      setApiError(message)
    }
  }

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-grid">
          <div className="login-left">
            <img
              src={LOGIN_ILLUSTRATION_URL}
              alt=""
              className="login-illustration select-none"
              draggable={false}
            />
          </div>

          <div className="login-right">
            <div className="login-card">
              <form onSubmit={handleSubmit(onSubmit)} className="login-form">
                <div className="flex flex-col gap-[30px]">
                  <img
                    src={LOGO_URL}
                    alt="PrepRoute"
                    className="h-[33px] w-[135px] object-contain object-left"
                    draggable={false}
                  />

                  <div className="flex flex-col gap-[30px]">
                    <div className="flex flex-col gap-5 leading-[1.5] text-[#374151]">
                      <h1 className="text-[20px] font-semibold">Login</h1>
                      <p className="text-[12px] font-normal">
                        Use your company provided Login credentials
                      </p>
                    </div>

                    <div className="flex flex-col gap-[30px]">
                      <div className="flex flex-col gap-[15px]">
                        <label htmlFor="userId" className="text-[16px] font-medium text-[#374151]">
                          User ID
                        </label>
                        <input
                          id="userId"
                          type="text"
                          placeholder="Enter User ID"
                          className={inputClass}
                          autoComplete="username"
                          {...register('userId')}
                        />
                        {errors.userId && (
                          <p className="text-sm text-red-500">{errors.userId.message}</p>
                        )}
                      </div>

                      <div className="flex flex-col gap-[15px]">
                        <label htmlFor="password" className="text-[16px] font-medium text-[#374151]">
                          Password
                        </label>
                        <input
                          id="password"
                          type="password"
                          placeholder="Enter Password"
                          className={inputClass}
                          autoComplete="current-password"
                          {...register('password')}
                        />
                        {errors.password && (
                          <p className="text-sm text-red-500">{errors.password.message}</p>
                        )}
                      </div>

                      <button
                        type="button"
                        className="text-[14px] text-[#1b5def] text-left hover:underline w-fit"
                      >
                        Forgot password?
                      </button>
                    </div>
                  </div>
                </div>

                {apiError && (
                  <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{apiError}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-12 w-full rounded-lg bg-[#5988ef] text-[16px] font-medium text-[#fafafa] flex items-center justify-center hover:bg-[#4a78df] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? 'Please wait...' : 'Login'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
