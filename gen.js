const fs = require('fs');
const path = require('path');

const base = 'C:\Users\Jesus-Softmods\Desktop\gym-app';

function makeFile(relPath, content) {
  const fullPath = path.join(base, relPath);
  const dir = path.dirname(fullPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('Created: ' + relPath);
}

const planTableContent = [
  "'use client'",
  "import { useTranslations } from 'next-intl'",
  "import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table'",
  "import Badge from '@/components/ui/Badge'",
  "import Button from '@/components/ui/Button'",
  "import { formatCurrency } from '@/lib/utils'",
  "import { Trash2 } from 'lucide-react'",
  "import { deleteMembershipPlan } from '@/lib/actions/membershipPlans'",
  "",
  "export default function PlanTable({ plans }) {",
  "  const t = useTranslations('membershipPlans')",
  "  const tc = useTranslations('common')",
  "",
  "  async function handleDelete(id) {",
  "    if (!confirm(tc('confirmDelete'))) return",
  "    await deleteMembershipPlan(id)",
  "  }",
  "",
  "  return (",
  "    <div className=\"bg-white rounded-xl border border-slate-200 overflow-hidden\">",
  "      <Table>",
  "        <Thead>",
  "          <Tr>",
  "            <Th>{t('name')}</Th>",
  "            <Th>{t('duration')}</Th>",
  "            <Th>{t('price')}</Th>",
  "            <Th>{tc('status')}</Th>",
  "            <Th>{tc('actions')}</Th>",
  "          </Tr>",
  "        </Thead>",
  "        <Tbody>",
  "          {plans.map((plan) => (",
  "            <Tr key={plan.id}>",
  "              <Td><span className=\"font-medium\">{plan.name}</span></Td>",
  "              <Td>{t(`durations.${plan.duration_type}`)}</Td>",
  "              <Td>{formatCurrency(plan.price)}</Td>",
  "              <Td>",
  "                <Badge variant={plan.is_active ? 'green' : 'red'}>",
  "                  {plan.is_active ? tc('active') : tc('inactive')}",
  "                </Badge>",
  "              </Td>",
  "              <Td>",
  "                <Button",
  "                  variant=\"ghost\"",
  "                  size=\"sm\"",
  "                  onClick={() => handleDelete(plan.id)}",
  "                  className=\"text-red-500 hover:text-red-700\"",
  "                >",
  "                  <Trash2 className=\"h-4 w-4\" />",
  "                </Button>",
  "              </Td>",
  "            </Tr>",
  "          ))}",
  "        </Tbody>",
  "      </Table>",
  "    </div>",
  "  )",
  "}"
].join('\n');

makeFile('src/components/features/membership-plans/PlanTable.js', planTableContent);
console.log('Done PlanTable.js');
