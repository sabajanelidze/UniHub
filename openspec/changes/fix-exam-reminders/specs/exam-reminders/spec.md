## ADDED Requirements

### Requirement: Student controls reminders per device
A signed-in student SHALL be able to turn exam reminders on and off for the device they use. The browser permission MUST only be asked after the student presses the button.

#### Scenario: Turn on
- **WHEN** a student with a group presses "ჩართვა" and allows notifications
- **THEN** the device is saved with the student's group and the card shows that reminders are on

#### Scenario: Turn off
- **WHEN** the student presses "გამორთვა" or signs out in Settings
- **THEN** the device is removed from the database and gets no more reminders

#### Scenario: Permission is blocked
- **WHEN** the browser blocks notifications
- **THEN** the card explains how to allow them and nothing is saved

#### Scenario: Group changes
- **WHEN** the student's group changes and they open the dashboard
- **THEN** the saved device gets the new group

### Requirement: One morning message
The system SHALL send at most one message per device per Tbilisi day. It lists the exams of the student's group that are today, tomorrow, in 3 days or in 7 days.

#### Scenario: Several exams
- **WHEN** the group has an exam tomorrow and one in 7 days
- **THEN** the device gets one message that lists both, the nearest first

#### Scenario: Nothing to say
- **WHEN** no exam falls on those days
- **THEN** no message is sent

#### Scenario: The job runs twice
- **WHEN** the job runs again on the same day
- **THEN** devices that already got a message get no second one

### Requirement: No wrong or partial reminders
The system MUST read the exam sheets fresh for each run and MUST NOT send anything if a sheet can't be read.

#### Scenario: Sheet is down
- **WHEN** one exam sheet fails to load
- **THEN** the run ends with an error and no message is sent

### Requirement: Protected endpoints
Sign-up MUST need a UniHub login. Sending MUST need the cron secret and MUST refuse when no secret is set.

#### Scenario: Secret is missing on the server
- **WHEN** `CRON_SECRET` is not set and someone calls the send route
- **THEN** the answer is 401 and nothing is sent

#### Scenario: Unknown push address
- **WHEN** a sign-up has an address that is not a known browser push service
- **THEN** the answer is 400 and nothing is saved
