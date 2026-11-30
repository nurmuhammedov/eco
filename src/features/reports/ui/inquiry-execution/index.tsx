import React from 'react'
import { ExecutionReport } from '../execution-report'

/** Inquiries, suggestions and violation reports still open, by how long they have waited; each counts in its own region */
const InquiryExecutionReport: React.FC = () => (
  <ExecutionReport endpoint="/reports/inquiry-execution" title="Murojaatlarning ijro muddati bo‘yicha umumiy hisobot" />
)

export default InquiryExecutionReport
