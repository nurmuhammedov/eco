import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { DialogClose } from '@radix-ui/react-dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/components/ui/form'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Textarea } from '@/shared/components/ui/textarea'
import { useState } from 'react'
import { useAdd } from '@/shared/hooks/api'
import { useQueryClient } from '@tanstack/react-query'
import { invalidateChangeDecision } from '@/features/register/register-change-detail/model/invalidate-change-decision'

const schema = z.object({
  description: z.string().min(1),
})

/**
 * Both go to `/changes/{id}/return`. A request to close an inspection is not
 * sent back by it but closed for good (REJECTED), so it is named for what it does.
 */
const ACTION_TEXTS = {
  return: { button: 'Qaytarish', reason: 'Qaytarish sababi', placeholder: 'Qaytarish bo‘yicha izohni kiriting' },
  reject: { button: 'Rad etish', reason: 'Rad etish sababi', placeholder: 'Rad etish sababini kiriting' },
} as const

interface Props {
  changeId: string
  /** The dialog's question, for a request that is not a change of registry data */
  title?: string
  /** What the decision leads to, under the question */
  description?: string
  action?: keyof typeof ACTION_TEXTS
  /** For a request that changes more than the change-request pages show */
  onSuccess?: () => void
}

const ReturnChangeModal = ({ changeId, title, description, action = 'return', onSuccess }: Props) => {
  const texts = ACTION_TEXTS[action]
  const [isShow, setIsShow] = useState(false)
  const queryClient = useQueryClient()
  const { mutateAsync, isPending } = useAdd(`/changes/${changeId}/return`)

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      description: '',
    },
  })

  function onSubmit(data: z.infer<typeof schema>) {
    mutateAsync(data).then(() => {
      setIsShow(false)
      form.reset()
      invalidateChangeDecision(queryClient)
      onSuccess?.()
    })
  }

  return (
    <Dialog
      onOpenChange={(open) => {
        setIsShow(open)
        if (!open) form.reset()
      }}
      open={isShow}
    >
      <DialogTrigger asChild>
        <Button variant="destructive">{texts.button}</Button>
      </DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{title ?? 'O‘zgartirishga so‘rovni qaytarmoqchimisiz?'}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>{texts.reason}</FormLabel>
                  <FormControl>
                    <Textarea className="resize-none" rows={7} placeholder={texts.placeholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button disabled={isPending} variant="outline" type="button">
                  Bekor qilish
                </Button>
              </DialogClose>
              <Button disabled={isPending} type="submit" variant="destructive">
                Tasdiqlash
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default ReturnChangeModal
