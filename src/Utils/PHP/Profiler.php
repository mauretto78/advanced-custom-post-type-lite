<?php

namespace ACPT_Lite\Utils\PHP;

/**
 * @see https://querymonitor.com/wordpress-debugging/profiling-and-logging/
 */
class Profiler
{
    public const START_ACTION = 'qm/start';
    public const LAP_ACTION = 'qm/lap';
    public const STOP_ACTION = 'qm/stop';

    public const LOG_DEBUG = 'qm/debug';
    public const LOG_INFO = 'qm/info';
    public const LOG_NOTICE = 'qm/notice';
    public const LOG_WARNING = 'qm/warning';
    public const LOG_ERROR = 'qm/error';
    public const LOG_CRITICAL = 'qm/critical';
    public const LOG_ALERT = 'qm/alert';
    public const LOG_EMERGENCY = 'qm/emergency';

    /**
     * Start the '$name' timer
     *
     * @param string $name
     * @return void
     */
    public static function start($name)
    {
        self::doOnInit(self::START_ACTION, $name);
    }

    /**
     * Call it when iterate over some data
     *
     * @param string $name
     * @return void
     */
    public static function lap($name)
    {
        self::doOnInit(self::LAP_ACTION, $name);
    }

    /**
     * Stop the '$name' timer
     *
     * @param string $name
     * @return void
     */
    public static function stop($name)
    {
        self::doOnInit(self::STOP_ACTION, $name);
    }

    /**
     * Log a message
     *
     * @param string $level
     * @param string $message
     * @return void
     */
    public static function log($level, $message)
    {
        $levels = [
            self::LOG_DEBUG,
            self::LOG_INFO,
            self::LOG_NOTICE,
            self::LOG_WARNING,
            self::LOG_ERROR,
            self::LOG_CRITICAL,
            self::LOG_ALERT,
            self::LOG_EMERGENCY,
        ];

        if (in_array($level, $levels)) {
            self::doOnInit($level, $message);
        }
    }

    /**
     * In dev mode, fire the Query Monitor action on 'init'.
     *
     * @param non-empty-string $action
     * @param string $argument
     * @return void
     */
    private static function doOnInit($action, $argument): void
    {
        if (ACPT_LITE_DEV_MODE) {
            add_action('init', function () use ($action, $argument) {
                do_action($action, $argument);
            });
        }
    }
}
