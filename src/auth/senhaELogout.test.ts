import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Rotas do archbase-security (ArchbaseAuthenticationController). Lê a fonte, como renovacaoDoToken.test.ts, porque
// importar o AppAuthenticator puxa o @archbase inteiro.
const fonte = readFileSync(resolve(__dirname, 'AppAuthenticator.ts'), 'utf8')
const trecho = (de: string, ate: string) => fonte.slice(fonte.indexOf(de), fonte.indexOf(ate, fonte.indexOf(de)))

describe('esqueci a senha — as rotas do archbase-security', () => {
  // /forgot-password e /reset-password não existem no backend: respondiam 404 e o fluxo nunca funcionou.
  it('envia o e-mail em POST /api/v1/auth/sendResetPasswordEmail/{email}', () => {
    const envio = trecho('sendResetPasswordEmail(email', 'resetPassword(')
    expect(envio).toContain('/api/v1/auth/sendResetPasswordEmail/${encodeURIComponent(email)}')
    expect(fonte).not.toContain('/api/v1/auth/forgot-password')
  })

  it('redefine em POST /api/v1/auth/resetPassword com { email, passwordResetToken, newPassword }', () => {
    const reset = trecho('resetPassword(email', 'public async login')
    expect(reset).toContain("'/api/v1/auth/resetPassword'")
    expect(reset).toContain('{ email, passwordResetToken, newPassword }')
    expect(fonte).not.toContain('/api/v1/auth/reset-password')
  })
})

describe('logout — chamado pelo gerenciador do @archbase/security 4.18', () => {
  // Desde a 4.18 o logout() do useArchbaseAuthenticationManager chama authenticator.logout(accessToken) antes de
  // limpar o estado; o token recebido é o da sessão que está saindo.
  it('usa o token que o gerenciador passa, e só na falta dele o da sessão', () => {
    const logout = trecho('public async logout', 'public async getCurrentUser')
    expect(logout).toContain('public async logout(accessToken?: string)')
    expect(logout).toContain('accessToken ?? tokenDaSessao()')
  })
})
