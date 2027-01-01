# Automatic worktree names in the tellok fork

Choose **New worktree** in Start or in the team editor. Type a name to use it verbatim (apart from surrounding spaces). Leave it blank to request a name once at launch. No model runs while typing, when working here, or when the description is empty.

The fork runs the installed `~/.local/bin/dsh` headless profile with a temporary overlay selecting DeepSeek Account Flash at low effort. This is a separate model request and may use account quota. Up to 2,000 characters from the request go to DeepSeek. Common links and credential patterns are filtered, but the filter cannot guarantee removal of private information. For sensitive tasks, enter a name manually.

The request runs in a temporary directory with the standard file, shell, web, and delegation tools disabled. Session files are temporary. The overlay does not modify the user profile. Missing runtime, unsuccessful sign-in, timeout (15 seconds), and invalid output use a local slug or `team-task`. If a name already exists, choose a different name manually.

Generated slugs use up to 48 lowercase ASCII letters, digits and hyphens. Orca controls the final branch prefix. A prefix of up to 12 characters including its slash fits the 60-character budget. No base branch or launch settings are changed.
