import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

// reporter.ts implementa el patron Observer: escucha los eventos del ciclo
// de vida de Playwright y emite un resumen conciso por consola. Se registra
// como reporter en playwright.config.ts.
class SummaryReporter implements Reporter {
  private passed = 0;
  private failed = 0;
  private skipped = 0;
  private flaky = 0;

  onBegin(_config: FullConfig, suite: Suite): void {
    console.log(`[harness] running ${suite.allTests().length} test(s)`);
  }

  onTestEnd(_test: TestCase, result: TestResult): void {
    // Guard clauses: cada estado sale temprano; sin cadenas if/else.
    if (result.status === 'skipped') {
      this.skipped += 1;
      return;
    }

    if (result.status === 'passed') {
      this.passed += 1;
      // Un test que pasa tras reintentar se considera inestable (flaky).
      this.flaky += result.retry > 0 ? 1 : 0;
      return;
    }

    // failed, timedOut o interrupted cuentan como fallo.
    this.failed += 1;
  }

  onEnd(result: FullResult): void {
    console.log(
      `[harness] ${result.status} | passed=${this.passed} ` +
        `failed=${this.failed} skipped=${this.skipped} flaky=${this.flaky}`,
    );
  }
}

export default SummaryReporter;
