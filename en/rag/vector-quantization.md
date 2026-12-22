---
# Copyright Vespa.ai. All rights reserved.
title: "Vector quantization"
---

_Vector quantization_ is a method that greatly reduces the memory footprint of vectors while
at the same time aiming to lose as little precision as possible in the process. This can allow many
more vectors to be stored per content node.

Vespa supports vector quantization using between 1 and 4 bits per dimension since version 8.782.30.

Terminology note: in Vespa, vector quantization may also be referred to by the term "tensor
quantization". This is because Vespa supports quantization of generalized mixed tensors containing
multiple dense vector subspaces. Fully sparse tensors are not supported; at least one dense
subspace must be present.

## Why use quantization?

[Embedding](/en/rag/embedding.html) models output high-dimensional vectors that attempt to capture
the semantics of the input text. Embeddings that are "semantically close" to each other are expected
to also be close in high-dimensional space, allowing us to use an approximate nearest neighbor index
to perform efficient (logarithmic complexity) indexing and querying.

To maximize query throughput and minimize latencies, embeddings are usually stored in memory.
Since the number of dimensions can be in the thousands and each dimension is usually represented
with a 32 or 16-bit floating point number, just a single such vector can require several kilobytes
of memory. When the number of vectors to store is in the hundreds of millions or billions per node,
this can quickly become uneconomic or unfeasible (usually: first the one, then the other).

Quantization can reduce the number of bits required per dimension from 32 or 16 down to as low
as 1 bit, directly translating to cost savings.

Disclaimer: as with all things, the "no free lunch" principle still applies; quantization is a
transformation that inherently loses information, so it must also necessarily result in reduced
accuracy/recall.

## When to not use quantization

Quantization is not a good fit for geo search or low dimensionality vectors. The geodegrees
distance function is disallowed for quantized tensors for this reason.

Quantizing a vector involves an initial transform that can be seen as evenly "distributing" the
energy of individual dimensions across all other dimensions (in a way that preserves relative
angles and distances). This reduces the impact of outliers. However, it also means that low
dimensionality vectors will suffer from reduced accuracy, as too much information will be lost
in the process.

## How to use

Quantization is enabled for individual tensor fields as part of configuring it as an attribute,
see the [schema reference](/en/reference/schemas/schemas.html#quantization) for details and
restrictions.

No changes are required to the feed or query tensors. The field behaves as if it were a field
of the configured tensor type, which greatly simplifies usage and migration to/from quantization
(note that this masquerade has certain performance implications, see [performance caveats](#performance-caveats)).

Example:
```vespa-schema-language
field my_vector type tensor<float>(x[1024]) {
  indexing: summary | attribute
  attribute {
    distance-metric: prenormalized-angular
    quantization {
      bits: 4
    }
  }
}
```

Quantized tensors attributes can also be easily used with HNSW indexes:

```vespa-schema-language
field my_vector type tensor<float>(x[1024]) {
  indexing: summary | attribute | index
  attribute {
    distance-metric: prenormalized-angular
    quantization {
      bits: 4
    }
  }
  index {
    hnsw {
      max-links-per-node: 16
      neighbors-to-explore-at-insert: 200
    }
  }
}
```
See the [embedding documentation](/en/rag/embedding.html#quantizing) for examples on how to
transition an existing schema to use quantization.

`quantization` has a single field, `bits`, which simultaneously controls the memory footprint
of the vector and how well the quantized vector approximates the original full-precision vector.

An appropriate `distance-metric` must also be chosen, as this affects how vectors are quantized
internally and therefore can’t be changed without removing and re-adding the attribute aspect
of the field. If not specified, the default distance metric of `euclidean` is assumed.
`euclidean` optimizes for minimum vector reconstruction error (MSE) and does not provide optimal
quantization for vectors that are compared with distances based on inner products (such as `angular`,
`dotproduct` etc.).

## Choosing the number of quantization bits

Generally speaking, the recall loss incurred from quantization can be expected to decrease
quadratically with the number of used bits per dimension. E.g. if the recall at 1 bit is ~77%,
recall at 2 bits is expected to be ~88%, at 3 bits ~93% and at 4 bits ~96%.

For high-dimensional embeddings (1000+ dimensions), our empirical observation is that 4-bit
quantization can be expected to have a recall within 2-10 percentage points of the full precision
vectors. A bit count of 4 is therefore often a reasonable "drop-in" replacement for full precision
vectors.

Accuracy increases both with the number of bits and the number of vector dimensions, so a
sufficiently high dimensionality vector may require fewer bits in practice.

The primary deciding factor is how much accuracy/recall loss you’re willing to tolerate. In turn,
the only real way to know the loss for your particular dataset is to _measure_ it. One way to do
this is to use a full precision attribute field in the document as the source of truth, and one
or more synthetic, quantized attribute fields sourced from this field as recall evaluation candidates.
See the [embedding documentation](/en/rag/embedding.html#quantizing) for an example.

For convenience, you can set up 4 synthetic quantized tensor fields, each with a distinct value
for `bits`, and use rank profiles to switch between them at query time.

To observe the impact of quantization alone, compare the recall of _exact searches_ on the full
precision tensor attribute versus the recall of _exact searches_ on the quantized attribute.
This also gives you an absolute upper bound for the recall that quantized _approximate_ nearest
neighbor searches can provide on the same attribute.

## Performance caveats

While significant effort has been expended on optimizing Vespa’s quantization implementation, the
initial release of tensor quantization has some important performance-related caveats to consider:

### Suboptimal partial updates to quantized tensor fields

Vespa currently always stores the full precision tensor data on disk for quantized attributes.
Unlike Vespa’s other in-memory attribute fields, quantized attributes are special in that they are
a _lossy_ representation of what’s stored in the document. This means a partial update to the quantized
tensor field cannot be satisfied from memory alone without losing precision, and must therefore use
the disk-backed data as input. Furthermore, the on-disk document must be written back afterwards
to update to the new source of truth.

This is the case for all partial updates involving quantized tensor fields, even those that replace
the entire tensor value (since the backing document must be directly updated).

Optimal feed performance for quantized tensors is therefore only achieved for tensors that are fed
as part of document-granularity put operations.

### Quantized attribute features are more expensive than regular tensor attributes

When using `attribute(my_quantized_tensor)` as part of a rank expression, this is exposed to the
ranking framework as a tensor of the same type as that specified for the field in the schema (e.g.
`tensor<float>(x[1024])`). Since the actual tensor data in `my_quantized_tensor` is in an
implementation-specific quantized binary representation, Vespa has to implicitly on-demand
_dequantize_ the underlying tensor data to the appropriate format as part of expression evaluation.
This takes CPU time and is therefore much more expensive compared to directly referencing
full-precision tensor attributes.

Consider using quantization-aware closeness features instead of explicitly using quantized
attribute references.

### No optimization of ranking sub-expressions when using quantized tensors

Related to the above point; when using regular, unquantized tensors Vespa will detect certain ranking
subexpression patterns and optimize them to use hardware accelerated vector kernels. For example,
the expression `sum(query(my_f32_query_vector) * attribute(my_f32_vector_attribute))` will be
automatically rewritten internally to use a mathematically equivalent vectorized `float` precision
dot product operation.

There is currently no special handling of quantized tensors for ranking expressions, which means
the custom vectorized distance kernels made for these will not be invoked. Instead, quantized
 vectors will be implicitly dequantized individually and used as part of full precision computations.

Instead, prefer using the native closeness features when possible, as these will use the optimized
distance computations.

