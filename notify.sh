#!/bin/bash
# Message has been composed with https://messagecardplayground.azurewebsites.net

function notify() {
    curl -X POST \
  "$WEBHOOK_CHANNEL" \
  -d "{
    '@type': 'MessageCard',
    '@context': 'https://schema.org/extensions',
    'summary': 'Deployment $(git log -1 --pretty=format:'%s')',
    'themeColor': '00ffd2',
    'title': 'ERP2 SDMS-FE $BRANCH_NAME Deployment',
    'sections': [
        {
          'activityTitle': '$(git log -1 --pretty=format:'%an')',
          'activitySubtitle': '$(git log -1 --pretty=format:'%ae')',
          'activityText': '$(git log -1 --pretty=format:'%ad')',
          'activityImage': 'https://basementdesigner.com/wp-content/uploads/2015/02/light-bulb-idea.jpg',
          'facts': [
              {
                  'name': 'Subject:',
                  'value': '$(git log -1 --pretty=format:'%s')'
              },
              {
                  'name': 'Branch:',
                  'value': '$BRANCH_NAME'
              },
              {
                  'name': 'Commit #:',
                  'value': '$(git log -1 --pretty=format:'%h')'
              }
          ],
          'text': '$(git log -1 --pretty=format:'%b')'
        },
        {
          'startGroup': true,
          'activitySubtitle': 'The artifacts for Collab and Intranet zone uploaded successfully!\n\nCheers! - QI SDMS FE Team'
        }
    ]     
}"
}

notify
