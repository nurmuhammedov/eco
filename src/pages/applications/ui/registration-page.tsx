import { RegistrationMode } from '@/features/application/application-table/model/registration-mode'
import { ApplicationListPage } from './application-page'

/** Every type the law does not yet let be registered by application, kept apart from "Arizalar" */
const RegistrationPage = () => <ApplicationListPage mode={RegistrationMode.UNOFFICIAL} />

export default RegistrationPage
