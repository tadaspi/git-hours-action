const core = require('@actions/core');
const exec = require('@actions/exec');

async function run() {
  try {
    const since = core.getInput('since') || '7 days ago';
    const until = core.getInput('until') || 'now';
    const hourlyRate = parseFloat(core.getInput('hourly-rate')) || 0;
    const maxGap = parseFloat(core.getInput('max-session-gap')) || 2;

    // Get commit timestamps
    let output = '';
    await exec.exec('git', ['log', '--format=%aI', `--since=${since}`, `--until=${until}`], {
      listeners: { stdout: (data) => { output += data.toString(); } }
    });

    const timestamps = output.trim().split('\n').filter(Boolean).map(t => new Date(t)).sort((a, b) => a - b);
    
    if (timestamps.length === 0) {
      core.setOutput('total-hours', '0');
      core.setOutput('total-commits', '0');
      core.setOutput('sessions', '0');
      core.setOutput('estimated-earnings', '0');
      core.info('No commits found in the specified time range.');
      return;
    }

    // Calculate work sessions (commits within maxGap hours of each other)
    let sessions = 1;
    let totalMinutes = 30; // Assume 30 min for first commit
    
    for (let i = 1; i < timestamps.length; i++) {
      const gap = (timestamps[i] - timestamps[i-1]) / (1000 * 60 * 60); // hours
      if (gap <= maxGap) {
        totalMinutes += gap * 60;
      } else {
        sessions++;
        totalMinutes += 30; // New session, assume 30 min for this commit
      }
    }

    const totalHours = Math.round(totalMinutes / 60 * 10) / 10;
    const earnings = hourlyRate > 0 ? Math.round(totalHours * hourlyRate * 100) / 100 : 0;

    core.setOutput('total-hours', totalHours.toString());
    core.setOutput('total-commits', timestamps.length.toString());
    core.setOutput('sessions', sessions.toString());
    core.setOutput('estimated-earnings', earnings.toString());

    core.info(`📊 Git Hours Report`);
    core.info(`Period: ${since} to ${until}`);
    core.info(`Commits analyzed: ${timestamps.length}`);
    core.info(`Work sessions: ${sessions}`);
    core.info(`Total hours: ${totalHours}`);
    if (hourlyRate > 0) {
      core.info(`Estimated earnings: $${earnings}`);
      core.info(``);
      core.info(`💡 Not sure what to charge? Calculate your ideal rate:`);
      core.info(`https://hourly-rate-calculator.tp-business.workers.dev`);
    } else {
      core.info(``);
      core.info(`💡 Add hourly-rate input to see earnings estimate.`);
      core.info(`Not sure what to charge? https://hourly-rate-calculator.tp-business.workers.dev`);
    }
  } catch (error) {
    core.setFailed(error.message);
  }
}

run();
