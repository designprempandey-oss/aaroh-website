import type { FilePreset } from 'tonette'

// From Tonette's library. This puts another one here:
// npx tonette@latest add <its name>
// Its sounds go in `data-sound` and `play()` by these names.
export const preset: FilePreset = {
  name: 'Halo',
  folder: '/sounds/halo',
  takes: {
    hover: 1, // the pointer moves over a control. Only if someone asked for it
    click: 1, // any ordinary button is pressed
    press: 1, // a button that's held goes down, as in push to talk
    release: 1, // and is let go
    'double-click': 1, // something is opened or edited with a double-click
    'long-press': 1, // something was held long enough to act
    'toggle-on': 1, // a switch is turned on
    'toggle-off': 1, // a switch is turned off
    check: 1, // a checkbox is ticked, or a task is done
    uncheck: 1, // a checkbox or a task is cleared
    select: 1, // one of several options is chosen, such as a radio button
    slide: 1, // a slider or a wheel moves one step
    'step-up': 1, // a number is raised by one, as in a stepper
    'step-down': 1, // a number is lowered by one
    key: 1, // a letter is typed
    backspace: 1, // a letter is deleted
    enter: 1, // a typed line is sent or added with Enter
    tab: 1, // another tab or page is shown
    next: 1, // a carousel, a calendar or a wizard goes forward
    back: 1, // and goes back
    refresh: 1, // pull to refresh lets go, or a list is loaded again
    open: 1, // a menu, a popover or a list opens
    close: 1, // a menu, a popover or a dialog closes
    expand: 1, // an accordion or a row unfolds
    collapse: 1, // and folds up
    dialog: 1, // a dialog opens
    lift: 1, // something is picked up to drag
    drop: 1, // and is dropped in its new place
    add: 1, // something is added: to a cart, a list or a collection
    delete: 1, // something is removed or thrown away
    copy: 1, // something is copied to the clipboard, or duplicated
    undo: 1, // the last action is undone
    like: 1, // something is liked, starred or saved for later
    success: 1, // a save, a form or a request worked
    error: 1, // it failed, or what was entered is wrong
    warning: 1, // something needs a look before going on
    info: 1, // a neutral message appears
    progress: 1, // a progress bar with a few steps moves one on
    complete: 1, // a long task is finished: an upload, an export, a whole list
    notify: 1, // a notification arrives
    send: 1, // a message or a form is sent
    receive: 1, // a message comes in, in the chat that's open
    lock: 1, // something is locked, or someone logs out
    unlock: 1, // something is unlocked, or someone logs in
    celebrate: 1, // a rare milestone, with confetti or the like
    thinking: 1, // an AI is working. Again every second or so until it answers
    answer: 1, // an AI's answer begins
    'answer-done': 1, // an AI's answer is complete
    stop: 1, // someone stops an AI's answer
    suggestion: 1, // an AI's suggestion shows up as someone types
    accept: 1, // a suggestion is accepted, as with Tab
    'mic-on': 1, // a microphone is turned on or unmuted
    'mic-off': 1, // a microphone is muted
    ring: 1, // a call comes in
    'call-start': 1, // a call is answered
    'call-end': 1, // a call ends
    join: 1, // someone joins a call, a room or a document
    leave: 1, // someone leaves it
    paid: 1, // a payment went through
    declined: 1, // a payment or a card was refused
    coupon: 1, // a discount code works
    swap: 1, // items make room as one is dragged past them
    snap: 1, // something snaps to a grid or a guide
    refuse: 1, // something can't be dropped or done here
    group: 1, // several things become one
    ungroup: 1, // a group is taken apart
    'zoom-in': 1, // zooming in one step
    'zoom-out': 1, // zooming out one step
    archive: 1, // something is archived or swiped away, but kept
    command: 1, // a command menu or a search opens
    found: 1, // a search has results
    'not-found': 1, // a search has none
    filter: 1, // a filter is applied
    sort: 1, // a table or a list is sorted
    upload: 1, // an upload starts
    download: 1, // a download is done
    share: 1, // something is shared or published
    digit: 1, // a digit of a passcode or a one-time code is entered
    verified: 1, // a code, a face or a fingerprint is accepted
    'not-verified': 1, // a code, a face or a fingerprint is refused
    play: 1, // playback starts
    pause: 1, // playback pauses
    record: 1, // a recording starts
    'record-stop': 1, // a recording stops
    shutter: 1, // a photo or a screenshot is taken
    'time-up': 1, // a timer reaches zero
    mention: 1, // someone is mentioned by name
    reaction: 1, // someone reacts with an emoji or applause
    goal: 1, // a goal or a streak is reached
    'level-up': 1, // someone reaches a new level
  },
}
