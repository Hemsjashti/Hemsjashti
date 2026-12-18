import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_DIR = path.join(__dirname, 'data');
const OUTPUT_PATH = path.join(DATA_DIR, 'github.json');

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const username = config.profile.githubUsername;
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const USER_AGENT = `hemendra-profile-engine/${username}`;

function computeStreaks(days) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let running = 0;

  for (const day of sorted) {
    if (day.count > 0) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  let current = 0;
  if (sorted.length > 0) {
    let idx = sorted.length - 1;
    // Allow today to have 0 contributions without breaking an active streak ending yesterday.
    if (sorted[idx].count === 0 && idx > 0 && sorted[idx - 1].count > 0) {
      idx -= 1;
    }
    while (idx >= 0 && sorted[idx].count > 0) {
      current += 1;
      idx -= 1;
    }
  }

  const activeDays = sorted.filter((d) => d.count > 0).length;
  const maxDayCount = sorted.reduce((m, d) => Math.max(m, d.count), 0);
  const busiestDay = sorted.reduce(
    (best, d) => (d.count > (best?.count ?? 0) ? d : best),
    null
  );

  return { current, longest, activeDays, maxDayCount, busiestDay };
}

function buildLanguageBreakdown(byteMap) {
  const entries = Object.entries(byteMap)
    .filter(([, bytes]) => bytes > 0)
    .sort((a, b) => b[1] - a[1]);

  const totalBytes = entries.reduce((sum, [, b]) => sum + b, 0);
  return {
    totalBytes,
    items: entries.map(([name, bytes]) => ({
      name,
      bytes,
      percentage: totalBytes > 0 ? Number(((bytes / totalBytes) * 100).toFixed(1)) : 0
    }))
  };
}

function mapLevelFromEnum(level) {
  switch (level) {
    case 'FIRST_QUARTILE':
      return 1;
    case 'SECOND_QUARTILE':
      return 2;
    case 'THIRD_QUARTILE':
      return 3;
    case 'FOURTH_QUARTILE':
      return 4;
    default:
      return 0;
  }
}

function groupDaysIntoWeeks(days) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const weeks = [];
  let currentWeek = [];

  for (const day of sorted) {
    const dow = new Date(`${day.date}T00:00:00Z`).getUTCDay();
    if (dow === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push({ ...day, weekday: dow });
  }
  if (currentWeek.length > 0) weeks.push(currentWeek);
  return weeks;
}

async function fetchViaGraphQL() {
  const query = `
    query ($login: String!) {
      user(login: $login) {
        login
        name
        location
        avatarUrl
        followers { totalCount }
        following { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, orderBy: { field: UPDATED_AT, direction: DESC }) {
          totalCount
          nodes {
            name
            description
            url
            stargazerCount
            forkCount
            isPrivate
            isFork
            updatedAt
            pushedAt
            primaryLanguage { name }
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name }
              }
            }
          }
        }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalPullRequestReviewContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': USER_AGENT
    },
    body: JSON.stringify({ query, variables: { login: username } })
  });

  if (!res.ok) {
    throw new Error(`GraphQL HTTP ${res.status}: ${await res.text()}`);
  }

  const payload = await res.json();
  if (payload.errors?.length) {
    throw new Error(`GraphQL error: ${payload.errors.map((e) => e.message).join('; ')}`);
  }

  const user = payload.data?.user;
  if (!user) throw new Error(`User "${username}" not found via GraphQL.`);

  const repos = user.repositories.nodes || [];
  const byteMap = {};
  let totalStars = 0;
  let totalForks = 0;
  const repoDetails = {};

  for (const repo of repos) {
    totalStars += repo.stargazerCount ?? 0;
    totalForks += repo.forkCount ?? 0;
    const langs = {};
    for (const edge of repo.languages?.edges || []) {
      const langName = edge.node.name;
      langs[langName] = edge.size;
      byteMap[langName] = (byteMap[langName] || 0) + edge.size;
    }
    repoDetails[repo.name] = {
      name: repo.name,
      url: repo.url,
      description: repo.description,
      primaryLanguage: repo.primaryLanguage?.name || null,
      languages: langs,
      stars: repo.stargazerCount ?? 0,
      forks: repo.forkCount ?? 0,
      updatedAt: repo.updatedAt
    };
  }

  const rawWeeks = user.contributionsCollection.contributionCalendar.weeks || [];
  const allDays = [];
  const weeks = rawWeeks.map((w) =>
    w.contributionDays.map((d) => {
      const day = {
        date: d.date,
        count: d.contributionCount,
        level: mapLevelFromEnum(d.contributionLevel),
        weekday: new Date(`${d.date}T00:00:00Z`).getUTCDay()
      };
      allDays.push(day);
      return day;
    })
  );

  const streaks = computeStreaks(allDays);
  const cc = user.contributionsCollection;

  return {
    fetchedAt: new Date().toISOString(),
    dataSource: 'graphql',
    isSample: false,
    username: user.login,
    profile: {
      name: user.name,
      location: user.location,
      followers: user.followers.totalCount,
      following: user.following.totalCount,
      publicRepos: user.repositories.totalCount
    },
    stats: {
      totalContributions: cc.contributionCalendar.totalContributions,
      commits: cc.totalCommitContributions,
      pullRequests: cc.totalPullRequestContributions,
      issues: cc.totalIssueContributions,
      reviews: cc.totalPullRequestReviewContributions,
      restrictedContributions: cc.restrictedContributionsCount,
      stars: totalStars,
      forks: totalForks,
      publicRepos: user.repositories.totalCount,
      followers: user.followers.totalCount,
      currentStreak: streaks.current,
      longestStreak: streaks.longest,
      activeDays: streaks.activeDays,
      maxDayCount: streaks.maxDayCount,
      busiestDay: streaks.busiestDay
    },
    languages: buildLanguageBreakdown(byteMap),
    calendar: {
      totalContributions: cc.contributionCalendar.totalContributions,
      startDate: allDays[0]?.date || null,
      endDate: allDays.at(-1)?.date || null,
      weeks
    },
    repositories: repoDetails
  };
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function fetchPublicContributions() {
  const res = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions`, {
    headers: { 'User-Agent': USER_AGENT }
  });
  if (!res.ok) throw new Error(`Contributions HTML HTTP ${res.status}`);
  const html = await res.text();

  const cells = [
    ...html.matchAll(
      /data-date="([^"]+)"\s+id="contribution-day-component-(\d+)-(\d+)"\s+data-level="(\d+)"/g
    )
  ];
  if (cells.length === 0) {
    throw new Error('Could not parse contribution cells from public HTML.');
  }

  const byId = new Map();
  for (const m of cells) {
    byId.set(`${m[2]}-${m[3]}`, { date: m[1], level: Number(m[4]), count: 0 });
  }

  const tooltips = [
    ...html.matchAll(/for="contribution-day-component-(\d+)-(\d+)"[^>]*>([^<]+)</g)
  ];
  for (const t of tooltips) {
    const entry = byId.get(`${t[1]}-${t[2]}`);
    if (!entry) continue;
    const match = t[3].trim().match(/^(\d+)\s+contribution/i);
    entry.count = match ? Number(match[1]) : 0;
  }

  const days = [...byId.values()].sort((a, b) => a.date.localeCompare(b.date));
  const totalContributions = days.reduce((sum, d) => sum + d.count, 0);
  const weeks = groupDaysIntoWeeks(days);

  return { days, weeks, totalContributions };
}

async function fetchViaPublicRest() {
  const user = await fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}`);
  const repos = await fetchJson(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`
  );
  const ownedRepos = repos.filter((r) => !r.fork);

  const byteMap = {};
  let totalStars = 0;
  let totalForks = 0;
  const repoDetails = {};

  for (const repo of ownedRepos) {
    totalStars += repo.stargazers_count ?? 0;
    totalForks += repo.forks_count ?? 0;
    let langs = {};
    try {
      langs = await fetchJson(repo.languages_url);
      for (const [k, v] of Object.entries(langs)) {
        byteMap[k] = (byteMap[k] || 0) + v;
      }
    } catch {
      // If language endpoint fails, leave empty instead of fabricating.
    }
    repoDetails[repo.name] = {
      name: repo.name,
      url: repo.html_url,
      description: repo.description,
      primaryLanguage: repo.language || null,
      languages: langs,
      stars: repo.stargazers_count ?? 0,
      forks: repo.forks_count ?? 0,
      updatedAt: repo.updated_at
    };
  }

  let contribData = null;
  try {
    contribData = await fetchPublicContributions();
  } catch (err) {
    console.warn(`[fetch] Public contributions calendar unavailable: ${err.message}`);
  }

  const streaks = contribData ? computeStreaks(contribData.days) : null;

  return {
    fetchedAt: new Date().toISOString(),
    dataSource: 'public-rest',
    isSample: false,
    username: user.login,
    profile: {
      name: user.name,
      location: user.location,
      followers: user.followers,
      following: user.following,
      publicRepos: user.public_repos
    },
    stats: {
      totalContributions: contribData ? contribData.totalContributions : null,
      commits: null,
      pullRequests: null,
      issues: null,
      reviews: null,
      restrictedContributions: null,
      stars: totalStars,
      forks: totalForks,
      publicRepos: user.public_repos,
      followers: user.followers,
      currentStreak: streaks ? streaks.current : null,
      longestStreak: streaks ? streaks.longest : null,
      activeDays: streaks ? streaks.activeDays : null,
      maxDayCount: streaks ? streaks.maxDayCount : null,
      busiestDay: streaks ? streaks.busiestDay : null
    },
    languages: buildLanguageBreakdown(byteMap),
    calendar: contribData
      ? {
          totalContributions: contribData.totalContributions,
          startDate: contribData.days[0]?.date || null,
          endDate: contribData.days.at(-1)?.date || null,
          weeks: contribData.weeks
        }
      : {
          totalContributions: null,
          startDate: null,
          endDate: null,
          weeks: []
        },
    repositories: repoDetails
  };
}

function buildSampleData() {
  const days = [];
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - 364);

  for (let i = 0; i < 365; i += 1) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const iso = d.toISOString().slice(0, 10);
    // Deterministic illustrative pattern clearly flagged as sample data.
    const seed = (i * 29 + d.getUTCDay() * 7) % 19;
    const count = seed === 0 ? 4 : seed === 3 ? 2 : seed === 11 ? 1 : 0;
    const level = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : 3;
    days.push({ date: iso, count, level, weekday: d.getUTCDay() });
  }

  const streaks = computeStreaks(days);
  const total = days.reduce((s, d) => s + d.count, 0);

  return {
    fetchedAt: new Date().toISOString(),
    dataSource: 'sample',
    isSample: true,
    username,
    profile: {
      name: config.profile.fullName,
      location: config.profile.location,
      followers: null,
      following: null,
      publicRepos: null
    },
    stats: {
      totalContributions: total,
      commits: null,
      pullRequests: null,
      issues: null,
      reviews: null,
      restrictedContributions: null,
      stars: null,
      forks: null,
      publicRepos: null,
      followers: null,
      currentStreak: streaks.current,
      longestStreak: streaks.longest,
      activeDays: streaks.activeDays,
      maxDayCount: streaks.maxDayCount,
      busiestDay: streaks.busiestDay
    },
    languages: {
      totalBytes: 0,
      items: []
    },
    calendar: {
      totalContributions: total,
      startDate: days[0]?.date || null,
      endDate: days.at(-1)?.date || null,
      weeks: groupDaysIntoWeeks(days)
    },
    repositories: {}
  };
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  let data;

  if (process.argv.includes('--sample')) {
    console.log('[fetch] Using sample preview data (--sample flag).');
    data = buildSampleData();
  } else if (token) {
    try {
      console.log(`[fetch] Fetching live data for @${username} via GitHub GraphQL API...`);
      data = await fetchViaGraphQL();
    } catch (err) {
      console.warn(`[fetch] GraphQL fetch failed (${err.message}). Falling back to public REST...`);
      try {
        data = await fetchViaPublicRest();
      } catch (restErr) {
        console.warn(`[fetch] Public REST failed (${restErr.message}). Falling back to sample data.`);
        data = buildSampleData();
      }
    }
  } else {
    console.log(
      `[fetch] No GITHUB_TOKEN set. Fetching public profile data for @${username} via GitHub REST + contributions calendar...`
    );
    try {
      data = await fetchViaPublicRest();
    } catch (err) {
      console.warn(`[fetch] Public REST failed (${err.message}). Falling back to sample data.`);
      data = buildSampleData();
    }
  }

  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  console.log(
    `[fetch] Saved ${OUTPUT_PATH} (source=${data.dataSource}, isSample=${data.isSample}, repos=${data.stats.publicRepos ?? 'N/A'}, stars=${data.stats.stars ?? 'N/A'}, followers=${data.stats.followers ?? 'N/A'}, contrib=${data.stats.totalContributions ?? 'N/A'})`
  );
}

main().catch((err) => {
  console.error('[fetch] Fatal error:', err);
  process.exit(1);
});
