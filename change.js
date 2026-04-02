import simpleGit from 'simple-git';

const git = simpleGit();

async function rewrite() {
  // Ensure clean state
  const status = await git.status();
  if (!status.isClean()) {
    console.log("Repo not clean. Stashing changes...");
    await git.stash();
  }

  // Suppress warning
  process.env.FILTER_BRANCH_SQUELCH_WARNING = "1";

  await git.raw([
    'filter-branch',
    '--env-filter',
    `
    if [ "$GIT_AUTHOR_EMAIL" = "keval.sanchania@mindinventory.com" ];
    then
      export GIT_AUTHOR_NAME="Keval";
      export GIT_AUTHOR_EMAIL="kevalgajjar86@gmail.com";
    fi
    `,
    '--',
    '--all'
  ]);

  console.log("Done rewriting history");
}

rewrite();