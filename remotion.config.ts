import { Config } from '@remotion/cli/config';

// The cache takes hundreds of megabytes and saves a couple of seconds.
Config.setCachingEnabled(false);
