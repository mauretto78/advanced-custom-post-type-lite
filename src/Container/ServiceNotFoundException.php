<?php

namespace ACPT_Lite\Container;

use ACPT_Lite\Vendor\Psr\Container\NotFoundExceptionInterface;

class ServiceNotFoundException extends \RuntimeException implements NotFoundExceptionInterface
{
}
