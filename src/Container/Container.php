<?php

namespace ACPT_Lite\Container;

use ACPT_Lite\Vendor\Psr\Container\ContainerInterface;

/**
 * A small PSR-11 container with lazy factories (ported from ACPT Migrate).
 *
 * Factories are registered once (see Services::definitions()) and each service is
 * built on its first get(), then reused for the rest of the request. Nothing is
 * constructed eagerly, and factories must have no side effects: building a service
 * may happen on any hook, in PHPUnit or in WP-CLI.
 */
class Container implements ContainerInterface
{
    /**
     * @var array<string, callable(Container): mixed>
     */
    private array $factories;

    /**
     * @var array<string, mixed>
     */
    private array $instances = [];

    /**
     * @param array<string, callable(Container): mixed> $factories
     */
    public function __construct(array $factories)
    {
        $this->factories = $factories;
    }

    /**
     * Returns the service registered under $id, building it on the first call.
     * A class or interface name as $id returns an instance of that type.
     *
     * @template T of object
     *
     * @param class-string<T>|string $id
     *
     * @return ($id is class-string<T> ? T : mixed)
     * @throws ServiceNotFoundException
     */
    public function get(string $id)
    {
        if (array_key_exists($id, $this->instances)) {
            return $this->instances[$id];
        }

        if (!$this->has($id)) {
            throw new ServiceNotFoundException(sprintf('Service "%s" is not registered.', $id));
        }

        $this->instances[$id] = ($this->factories[$id])($this);

        return $this->instances[$id];
    }

    /**
     * @param string $id
     *
     * @return bool
     */
    public function has(string $id): bool
    {
        return isset($this->factories[$id]);
    }

    /**
     * Whether the service was already built: lets a caller act on a service only
     * when it exists (e.g. forget a store nobody loaded) without building it.
     *
     * @param string $id
     *
     * @return bool
     */
    public function resolved(string $id): bool
    {
        return array_key_exists($id, $this->instances);
    }
}
