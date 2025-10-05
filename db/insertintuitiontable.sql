-- Sample data for intuitions table
-- Note: Replace user_id and userid values with actual user data from your users table

-- Sample intuitions for user_id = 1 (replace with actual user_id)
INSERT INTO intuitions (user_id, userid, intuition_date, intuition_text, comments) VALUES
(1, 'testuser', '2024-12-15', 
'Today I felt a strong sense of clarity about my career path. The morning meditation revealed that I should focus more on creative projects rather than just technical work. There was a moment during lunch when I suddenly understood why certain opportunities haven''t worked out - they weren''t aligned with my true purpose.',
'This insight came after weeks of feeling stuck. I should trust these intuitive moments more. Planning to start that art project I''ve been postponing.'),

(1, 'testuser', '2024-12-14',
'Had an interesting dream about water flowing uphill. Woke up with the realization that sometimes we need to go against conventional wisdom to reach our goals. The universe seems to be telling me to take that unconventional approach I''ve been considering.',
'The dream felt very symbolic. Water usually flows down, but in the dream it was effortless going up. Maybe this is about my current situation requiring an uphill battle that will actually be easier than expected.'),

(1, 'testuser', '2024-12-13',
'Strong intuition about reaching out to an old friend today. Followed through and discovered they were going through exactly what I experienced last year. Was able to offer support and guidance. These synchronicities are becoming more frequent.',
'It''s amazing how intuition works. I almost didn''t make that call, but something kept nudging me. Glad I listened to that inner voice.'),

(1, 'testuser', '2024-12-12',
'Felt drawn to take a different route home from work. Discovered a beautiful little bookstore I''ve never noticed before. Found a book that seems to contain exactly the answers I''ve been seeking about mindfulness and presence.',
'Sometimes the smallest detours lead to the biggest discoveries. The book is called "The Power of Now" - perfect timing.'),

(1, 'testuser', '2024-12-11',
'During morning coffee, had a sudden knowing that today would bring an important message. Around 3 PM, received an unexpected email about a job opportunity that aligns perfectly with my values and goals.',
'These premonitions are getting stronger. I should start keeping better track of them to see patterns.'),

(1, 'testuser', '2024-12-10',
'Intuition told me to spend more time in nature today. Went for a long walk in the park and felt a deep sense of peace and connection. Realized I''ve been too caught up in digital distractions lately.',
'Nature always provides the reset I need. Planning to make this a daily practice, not just when intuition prompts me.'),

(1, 'testuser', '2024-12-09',
'Had a strong feeling that I should call my grandmother. When I did, she mentioned she had been thinking about me all day and feeling a bit lonely. Spent an hour on the phone sharing stories.',
'These family connections through intuition are precious. Grandma seemed so happy to hear from me. Trust these impulses more.'),

(1, 'testuser', '2024-12-08',
'Woke up with a clear vision of reorganizing my living space. Spent the day decluttering and rearranging. The energy in the room feels completely different now - lighter and more inspiring.',
'Physical space really does affect mental space. The intuition to change my environment was spot on.'),

(1, 'testuser', '2024-12-07',
'Intuition guided me to try a new meditation technique today. Instead of focusing on breath, focused on the space between thoughts. Experienced a profound sense of stillness and clarity.',
'This new approach feels more natural for me. Sometimes we need to trust our inner guidance over established methods.'),

(1, 'testuser', '2024-12-06',
'Had a knowing that I should write down my thoughts about the project at work. While writing, discovered a solution to a problem that has been bothering the team for weeks.',
'Writing as a tool for accessing intuition is powerful. The solution came through the process, not from thinking harder about it.');

-- Sample entries with only intuition text (no comments)
INSERT INTO intuitions (user_id, userid, intuition_date, intuition_text, comments) VALUES
(1, 'testuser', '2024-12-05',
'Brief but strong intuition to check in with my health. Scheduled that doctor appointment I''ve been putting off.',
''),

(1, 'testuser', '2024-12-04',
'Felt guided to learn something new today. Started an online course about sustainable living.',
'');

-- Sample entries with only comments (no intuition text)
INSERT INTO intuitions (user_id, userid, intuition_date, intuition_text, comments) VALUES
(1, 'testuser', '2024-12-03',
'',
'Quiet day for intuitions, but noticed I felt more grounded and centered than usual. Sometimes the absence of strong messages is itself a message - to simply be present.'),

(1, 'testuser', '2024-12-02',
'',
'Reflecting on yesterday''s insights. The pattern I''m noticing is that my strongest intuitions come in the morning or during quiet moments. Need to create more space for these.');

-- Instructions for customizing the data:
-- 1. Replace user_id = 1 with the actual user_id from your users table
-- 2. Replace 'testuser' with the actual userid from your users table  
-- 3. Adjust dates to be more recent or relevant to your testing needs
-- 4. Modify the content to match your testing scenarios

-- To find your user_id and userid, run:
-- SELECT serialno, userid FROM users WHERE userid = 'your_username';
