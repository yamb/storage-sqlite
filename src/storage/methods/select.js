import { buildSelect } from '../../query/build.js';
import { openState } from '../internal.js';

function present(row) {
  return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null));
}

export default {
  name: 'select',

  fn(storage, query, fields, options = {}) {
    options.signal?.throwIfAborted();
    const { sql, bindings } = buildSelect(
      query,
      fields,
      options,
      openState(storage).optionDefaults
    );

    return {
      async *[Symbol.asyncIterator]() {
        options.signal?.throwIfAborted();
        // Statement iterators share execution state; each traversal needs its own statement.
        using stmt = openState(storage).db.prepare(sql);

        for (const row of stmt.iterate(...bindings)) {
          options.signal?.throwIfAborted();
          yield present(row);
        }
      }
    };
  }
};
