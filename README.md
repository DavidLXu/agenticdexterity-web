# Agentic Dexterity

[Research site](https://davidlxu.github.io/agenticdexterity-web/?lang=en) · [中文页面](https://davidlxu.github.io/agenticdexterity-web/?lang=zh) · [RevoBench](https://davidlxu.github.io/RevoBench-Web/)

We use RevoHarness to study how a coding agent writes and revises robot controllers in RevoBench. This repository contains the public research summary, five simulation replays and the measurements behind the figures. All results are from pilot studies in simulation.

## Reading the data

[Download the measurements](./study.json). The studies have different starting conditions, budgets and endpoints.

- `trials` contains the final attempt for each of the five cold-start tasks. A task had one fixed layout and at most ten submissions. One scripted hammer submission counted toward the cap but was excluded from the agent evaluation. `gates` records task completion, required contact and joint command speed compliance, in that order.
- Videos replay measured joint and object poses at 60 fps. Entry `i` in a trace corresponds to frame `i`, starting at zero. `contact` encodes no contact (0), contact (1) or contact with a moving target (2). Motion requires the same target to exceed 0.01 m/s or 0.1 rad/s. Each observation precedes its command.
- `peak_joint_command_rad_s` gives the largest absolute change per second across the 56 joint targets, rounded to three decimals. The first entry is null because there is no preceding command. The plot scales each trial separately.
- `baseline` gives one parameter choice per task for each fixed-template condition. The two digits indicate critic feedback and human demonstration access, respectively. The four conditions share some trajectories and have a different budget from cold-start search.
- `hammer` gives the maximum lift in millimeters and counts of attempts reaching the aiming stage and completing the task in two 30-attempt searches with a human video reference.
- `budget` summarizes 16 searches with geometry, video and touch. Each task had a 250,000-token limit. `tokens` counts reported usage and `reserved` records the conservative allowance for missing receipts.
- `policy` reports success percentages in the order ACT, Diffusion Policy and π₀.₅. Each training set has 50 demonstrations per task. Each policy was evaluated on 25 shared, unseen starts per task with one training seed. The mean weights all four tasks equally.

The rotating cover gallery illustrates RevoBench scenarios. The experiment player shows the measured trials used for the five-task study.

## Publishing

GitHub Pages serves the root of `main` without a build step. The English and Chinese versions share the same measurements. The language switch updates the `lang` query parameter. The site uses a locally hosted [Inter font](./fonts/Inter-OFL.txt).
