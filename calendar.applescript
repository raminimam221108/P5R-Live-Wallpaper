-- calendar.applescript
-- Fetch events and birthdays for the next 30 days
-- Returns valid JSON for Übersicht React widget

-- Helper to escape quotes in titles
on escapeQuotes(theText)
	return my replaceText(theText, "\"", "\\\"")
end escapeQuotes

-- Helper to replace text
on replaceText(theText, searchString, replacementString)
	set AppleScript's text item delimiters to searchString
	set tempList to text items of theText
	set AppleScript's text item delimiters to replacementString
	set newText to tempList as string
	set AppleScript's text item delimiters to ""
	return newText
end replaceText

set outputList to {}

tell application "Calendar"
	set today to current date
	set endDate to today + 30 * days
	
	-- Fetch regular events
	repeat with cal in calendars
		repeat with ev in (every event of cal whose start date ≥ today and start date ≤ endDate)
			set evTitle to escapeQuotes(summary of ev)
			set evDate to start date of ev
			set evDict to "{ \"title\": \"" & evTitle & "\", \"date\": \"" & evDate & "\" }"
			set end of outputList to evDict
		end repeat
	end repeat
	
	-- Fetch birthdays from the Birthdays calendar
	repeat with cal in calendars
		if name of cal contains "Birthdays" then
			repeat with ev in (every event of cal whose start date ≥ today and start date ≤ endDate)
				set evTitle to escapeQuotes(summary of ev)
				set evDate to start date of ev
				set evDict to "{ \"title\": \"" & evTitle & "\", \"date\": \"" & evDate & "\", \"birthday\": true }"
				set end of outputList to evDict
			end repeat
		end if
	end repeat
end tell

-- Join items with commas to form valid JSON array
set AppleScript's text item delimiters to ","
set jsonArray to "[" & outputList as string & "]"
set AppleScript's text item delimiters to ""

return jsonArray
