export const orderStatusLabel = (key?: number) => {
  const { t } = useI18n()
  switch (key) {
    case -1:
      return t('order_closed')
    case 0:
      return t('order_submitted')
    case 1:
      return t('order_waiting')
    case 2:
      return t('order_taken')
    case 3:
      return t('order_rejected')
    case 4:
      return t('order_completed')
    default:
      return t('order_unknown')
  }
}
