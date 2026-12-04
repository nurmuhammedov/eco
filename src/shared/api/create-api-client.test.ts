import { describe, expect, it, vi } from 'vitest'
import type { AxiosInstance } from 'axios'
import { createApiClient } from './create-api-client'

/** A client whose every request the backend refuses with this body */
const refusedWith = (status: number, body: unknown) =>
  createApiClient({
    request: vi.fn().mockRejectedValue({ message: 'Request failed', response: { status, data: body } }),
  } as unknown as AxiosInstance)

const thrownBy = (request: Promise<unknown>) =>
  request.then(
    () => expect.fail('the request was not refused'),
    (e) => e
  )

describe('createApiClient errors', () => {
  it('passes on the validation messages the backend sends in `data`, keyed by its check', async () => {
    const client = refusedWith(400, {
      success: false,
      message: 'Kerakli qatorlar to‘ldirilmadi',
      data: { projectDocFileValid: 'Loyiha hujjati fayli yuklanmadi' },
    })

    expect(await thrownBy(client.post('/conclusions', { type: 'LH' }))).toMatchObject({
      success: false,
      status: 400,
      message: 'Kerakli qatorlar to‘ldirilmadi',
      errors: { projectDocFileValid: 'Loyiha hujjati fayli yuklanmadi' },
    })
  })

  it('still reads them from `errors` where a response keeps them there', async () => {
    const client = refusedWith(400, { message: 'Xato', errors: { name: 'Nomi kiritilmadi' } })

    expect(await thrownBy(client.post('/x', {}))).toMatchObject({ errors: { name: 'Nomi kiritilmadi' } })
  })

  it('has no field messages when `data` is anything else', async () => {
    for (const data of [null, 'matn', ['a'], { count: 3 }]) {
      const client = refusedWith(409, { message: 'Ziddiyat', data })

      expect(await thrownBy(client.post('/x', {}))).toMatchObject({ status: 409, message: 'Ziddiyat', errors: {} })
    }
  })
})
