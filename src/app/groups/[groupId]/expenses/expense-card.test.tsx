import { ExpenseCard } from './expense-card'
import '@testing-library/jest-dom'
import { render, screen, within } from '@testing-library/react'

jest.mock('next-intl', () => ({
  useLocale: () => 'en-US',
  useTranslations: () => {
    const translate = (key: string) => key
    translate.rich = (key: string) => key
    return translate
  },
}))
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }))
jest.mock('next/link', () => ({
  __esModule: true,
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode
    href: string
  }) => <a href={href}>{children}</a>,
}))
jest.mock('./active-user-balance', () => ({ ActiveUserBalance: () => null }))
jest.mock('./category-icon', () => ({ CategoryIcon: () => null }))
jest.mock('./documents-count', () => ({ DocumentsCount: () => null }))

const currency = {
  name: 'US Dollar',
  symbol_native: '$',
  symbol: '$',
  code: 'USD',
  name_plural: 'US dollars',
  rounding: 0,
  decimal_digits: 2,
}

const expense = {
  id: 'expense-1',
  title: 'Client dinner',
  amount: 1000,
  category: null,
  createdAt: new Date(),
  expenseDate: new Date('2026-11-20'),
  isReimbursement: false,
  originalAmount: null,
  originalCurrency: null,
  paidBy: { id: 'participant-1', name: 'Alex' },
  paidFor: [],
  splitMode: 'EVENLY',
  recurrenceRule: 'NONE',
  tags: ['Work', 'Client dinner'],
  _count: { documents: 0 },
}

describe('ExpenseCard tags', () => {
  it('shows all tags for the expense', () => {
    render(
      <ExpenseCard
        expense={expense as never}
        currency={currency}
        groupId="group-1"
        participantCount={1}
      />,
    )

    const tags = screen.getByLabelText('tagsLabel')
    expect(within(tags).getByText('Work')).toBeInTheDocument()
    expect(within(tags).getByText('Client dinner')).toBeInTheDocument()
  })

  it('renders an untagged expense without tag labels', () => {
    render(
      <ExpenseCard
        expense={{ ...expense, tags: [] } as never}
        currency={currency}
        groupId="group-1"
        participantCount={1}
      />,
    )

    expect(screen.queryByLabelText('tagsLabel')).not.toBeInTheDocument()
  })
})
