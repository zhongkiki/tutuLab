const { withMainActivity } = require('expo/config-plugins')

const NOTICE_INTENT = `
  override fun onNewIntent(intent: android.content.Intent) {
    // Expo can receive this while React is still starting after process death.
    if (intent.action == app.tutulab.android.TutuLabAndroidModule.OPEN_CONVERSATION_NOTICE) setIntent(intent)
    super.onNewIntent(intent)
  }
`

module.exports = function withConversationNoticeIntent(config) {
  return withMainActivity(config, (activity) => {
    const { contents, language } = activity.modResults
    if (contents.includes('TutuLabAndroidModule.OPEN_CONVERSATION_NOTICE')) return activity
    const next = contents.replace(/^(class MainActivity : ReactActivity\(\) \{\r?\n)/m, (start) => `${start}${NOTICE_INTENT}`)
    if (language !== 'kt' || next === contents) throw new Error('conversation-notice-intent: expected a Kotlin MainActivity')
    activity.modResults.contents = next
    return activity
  })
}
