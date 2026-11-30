import React from 'react'
import { ExecutionReport } from '../execution-report'

/**
 * Registry change requests still open, by how long they have waited. The IRS, X-ray and
 * radiation profile ones are the Committee's and come as its own second row.
 */
const ChangeExecutionReport: React.FC = () => (
  <ExecutionReport endpoint="/reports/change-execution" title="So‘rovlarning ijro muddati bo‘yicha umumiy hisobot" />
)

export default ChangeExecutionReport
