import 'dotenv/config'
import { prisma } from '@/lib/prisma'

const demoGroup = {
  id: 'final-demo',
  name: 'Final Project Demo',
  currency: '$',
  currencyCode: 'USD',
}

const participants = [
  { id: 'final-demo-alex', name: 'Alex' },
  { id: 'final-demo-jamie', name: 'Jamie' },
  { id: 'final-demo-sam', name: 'Sam' },
]

async function seedDemo() {
  await prisma.group.upsert({
    where: { id: demoGroup.id },
    create: {
      ...demoGroup,
      participants: { create: participants },
    },
    update: {
      name: demoGroup.name,
      currency: demoGroup.currency,
      currencyCode: demoGroup.currencyCode,
    },
  })

  for (const participant of participants) {
    await prisma.participant.upsert({
      where: { id: participant.id },
      create: { ...participant, groupId: demoGroup.id },
      update: { name: participant.name, groupId: demoGroup.id },
    })
  }

  const examples = [
    {
      id: 'final-demo-expense-1',
      title: 'Client dinner',
      amount: 8400,
      paidById: participants[0].id,
      tags: ['Work', 'Client dinner'],
    },
    {
      id: 'final-demo-expense-2',
      title: 'Museum tickets',
      amount: 4500,
      paidById: participants[1].id,
      tags: ['Trip', 'Weekend'],
    },
    {
      id: 'final-demo-expense-3',
      title: 'Taxi to hotel',
      amount: 3200,
      paidById: participants[2].id,
      tags: ['Trip'],
    },
  ]

  for (const [index, expense] of examples.entries()) {
    await prisma.expense.upsert({
      where: { id: expense.id },
      create: {
        ...expense,
        groupId: demoGroup.id,
        categoryId: 0,
        expenseDate: new Date(Date.UTC(2026, 10, 20 + index)),
        paidFor: {
          create: participants.map(({ id }) => ({
            participantId: id,
            shares: 1,
          })),
        },
      },
      update: {
        title: expense.title,
        amount: expense.amount,
        paidById: expense.paidById,
        tags: expense.tags,
      },
    })
  }
}

seedDemo()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => prisma.$disconnect())
